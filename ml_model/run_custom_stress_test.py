"""
run_custom_stress_test.py
=========================
Custom Adversarial Stress Testing & Feature Ablation Suite for UPI Financial Fraud Detection.
Evaluates:
  Part 1: 5 Adversarial Edge-Case Scenarios
  Part 2: 5-Step Feature Ablation Ladder (Overfitting / Cliff Check)
  Part 3: TreeSHAP Attribution Analysis for every scenario
"""

import os
import sys
import warnings
warnings.filterwarnings('ignore')

# Ensure standard output handles UTF-8 on Windows
if sys.platform == 'win32':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

import numpy as np
import pandas as pd
import joblib
import shap

# 1. Load the Production Artifacts
MODEL_PATH = "models/final_upi_fraud_model.joblib"

if not os.path.exists(MODEL_PATH):
    print(f"Error: Model artifact not found at '{MODEL_PATH}'.")
    sys.exit(1)

print(f"Loading production models and metadata from '{MODEL_PATH}'...")
artifact = joblib.load(MODEL_PATH)

lgb_model = artifact['lgb_model']
xgb_model = artifact['xgb_model']
global_model = artifact['global_model']
features = artifact['features']
cat_cols = artifact['cat_cols']
cat_maps = artifact['cat_maps']
features_global = artifact['features_global']
merchant_medians = artifact.get('merchant_medians', {})
bank_medians = artifact.get('bank_medians', {})

# Initialize TreeSHAP Explainer
print("Initializing TreeSHAP Explainer on LightGBM Expert Model...")
shap_explainer = shap.TreeExplainer(lgb_model)
print("All models and explainers initialized successfully!\n")

def prepare_and_score(tx_dict: dict):
    """
    Transforms a raw transaction dictionary into the exact 40-feature vector,
    computes Step 1 Global Transfer Prior, scores through LightGBM and XGBoost,
    blends probabilities, assigns operational tier, and computes Top 3 TreeSHAP features.
    """
    amt = float(tx_dict['amount'])
    hour = int(tx_dict['hour'])
    
    old_o = float(tx_dict.get('oldbalanceOrg', 25000.0))
    new_o = float(tx_dict.get('newbalanceOrig', max(0.0, old_o - amt)))
    old_d = float(tx_dict.get('oldbalanceDest', 5000.0))
    new_d = float(tx_dict.get('newbalanceDest', old_d + amt))
    is_drained = 1 if new_o == 0 else 0
    
    # Step 1: Global Ledger Transfer Feature Stacking
    g_row = pd.DataFrame([{
        'amount': amt, 'oldbalanceOrg': old_o, 'newbalanceOrig': new_o,
        'oldbalanceDest': old_d, 'newbalanceDest': new_d, 'is_drained': is_drained
    }])[features_global]
    global_prior = float(global_model.predict_proba(g_row)[0, 1])
    
    s_bank = str(tx_dict.get('sender_bank', 'SBI'))
    r_bank = str(tx_dict.get('receiver_bank', 'SBI'))
    s_age = str(tx_dict.get('sender_age_group', '26-35'))
    r_age = str(tx_dict.get('receiver_age_group', '26-35'))
    
    ip_raw = float(tx_dict.get('ip_risk_score', 15.0))
    ip_val = (ip_raw * 100.0) if ip_raw <= 1.0 else ip_raw
    vel_val = float(tx_dict.get('velocity_10min', 1.0))
    rem_val = float(tx_dict.get('remote_access_flag', 0.0))
    mule_val = float(tx_dict.get('mule_account_link', 0.0))
    fail_val = float(tx_dict.get('failed_attempts', 0.0))
    
    comp_risk = (rem_val * 3.0) + (mule_val * 3.0) + (fail_val * 1.5) + (ip_val / 25.0) + (vel_val / 2.0)
    
    m_cat = str(tx_dict.get('merchant_category', 'Grocery'))
    m_median = merchant_medians.get(m_cat, 450.0)
    amt_to_m = min(amt / (m_median + 1.0), 500.0)
    
    b_median = bank_medians.get(s_bank, 1200.0)
    amt_to_b = min(amt / (b_median + 1.0), 500.0)
    
    is_off_hrs = 1 if (hour >= 23 or hour <= 5) else 0
    is_wknd = int(tx_dict.get('is_weekend', 0))
    
    row = {
        'amount': amt,
        'log_amount': np.log1p(amt),
        'is_round_amount': 1 if (amt % 500 == 0 or amt % 1000 == 0) else 0,
        'oldbalanceOrg': old_o,
        'newbalanceOrig': new_o,
        'oldbalanceDest': old_d,
        'newbalanceDest': new_d,
        'is_drained': is_drained,
        'global_ledger_prior': global_prior,
        'hour': hour,
        'hour_sin': np.sin(2 * np.pi * hour / 24),
        'hour_cos': np.cos(2 * np.pi * hour / 24),
        'is_off_hours': is_off_hrs,
        'is_weekend': is_wknd,
        'off_hours_weekend': is_off_hrs * is_wknd,
        'is_high_inr_limit': 1 if amt >= 100000 else 0,
        'amount_to_merchant_median': amt_to_m,
        'amount_to_bank_median': amt_to_b,
        'is_interbank': 1 if s_bank != r_bank else 0,
        'is_age_mismatch': 1 if s_age != r_age else 0,
        'is_senior_target': 1 if (s_age in ['46-55', '56+'] and r_age in ['18-25', '26-35']) else 0,
        'telemetry_composite_risk': comp_risk,
        'device_change': float(tx_dict.get('device_change', 0.0)),
        'failed_attempts': fail_val,
        'ip_risk_score': ip_val,
        'velocity_10min': vel_val,
        'remote_access_flag': rem_val,
        'mule_account_link': mule_val,
        'day_of_week': str(tx_dict.get('day_of_week', 'Tuesday')),
        'transaction_type': str(tx_dict.get('transaction_type', 'P2M')),
        'merchant_category': m_cat,
        'device_type': str(tx_dict.get('device_type', 'Android')),
        'network_type': str(tx_dict.get('network_type', '4G')),
        'state': str(tx_dict.get('state', 'Maharashtra')),
        'sender_bank': s_bank,
        'receiver_bank': r_bank,
        'bank_corridor': f"{s_bank}_to_{r_bank}",
        'sender_age_group': s_age,
        'receiver_age_group': r_age,
        'age_pair': f"{s_age}_to_{r_age}"
    }
    
    df_single = pd.DataFrame([row])[features]
    for c in cat_cols:
        df_single[c] = pd.Categorical(df_single[c], categories=cat_maps[c])
        
    p_lgb = float(lgb_model.predict_proba(df_single)[0, 1])
    p_xgb = float(xgb_model.predict_proba(df_single)[0, 1])
    p_blended = 0.6 * p_lgb + 0.4 * p_xgb
    
    # Operational Decision Policy Tier with Enterprise Hybrid Guardrails
    policy_overrides = []
    
    # GUARDRAIL 1: Active Remote-Access / Malware Circuit Breaker (Fixes Flaw 2)
    # AnyDesk, TeamViewer, or screen-sharing tools are NEVER low-risk, regardless of transaction amount.
    if rem_val == 1.0:
        policy_overrides.append("Active remote screen-sharing software (AnyDesk/TeamViewer) intercepted")
        p_blended = max(p_blended, 0.85)  # Enforce minimum Critical Risk floor
        
    # GUARDRAIL 2: Benign Telemetry Liquidation Gating (Fixes Flaw 1)
    # An account balance reaching Rs.0 is only malicious if accompanied by risk multipliers.
    # If the transaction is daytime, with clean IP, 0 failed attempts, trusted device, and no mule link,
    # it is a routine rent/bill liquidation: dampen false-positive penalty.
    is_clean_benign_context = (
        rem_val == 0.0 and
        mule_val == 0.0 and
        fail_val == 0.0 and
        ip_val < 25.0 and
        vel_val <= 2.0 and
        is_off_hrs == 0 and
        amt <= 50000.0 and
        is_senior_target == 0
    )
    if is_drained == 1 and is_clean_benign_context:
        policy_overrides.append("Benign daytime balance liquidation verified (clean telemetry dampener applied)")
        p_blended = min(p_blended, 0.015)  # De-escalate to Low Risk Auto-Approve (< 2%)

    if p_blended < 0.02:
        tier = "LOW RISK"
        action = "AUTO-APPROVE (Zero Friction)"
    elif p_blended < 0.20:
        tier = "MEDIUM RISK"
        action = "2FA CHALLENGE (Biometric/OTP Prompt)"
    elif p_blended < 0.70:
        tier = "HIGH RISK"
        action = "MANUAL REVIEW (Hold Queue)"
    else:
        tier = "CRITICAL RISK"
        action = "DECLINE & FREEZE (Immediate Interdiction)"
        
    # TreeSHAP Attribution Calculation
    shap_vals = shap_explainer.shap_values(df_single)
    if isinstance(shap_vals, list):
        vals = shap_vals[1][0]
    elif len(shap_vals.shape) == 3:
        vals = shap_vals[0, :, 1]
    else:
        vals = shap_vals[0]
        
    top_indices = np.argsort(np.abs(vals))[-3:][::-1]
    top_shap = []
    for idx in top_indices:
        feat = features[idx]
        v = vals[idx]
        sign = "+" if v >= 0 else "-"
        top_shap.append(f"{feat} ({sign}{abs(v):.2f})")
        
    return {
        'global_prior': global_prior,
        'lgb_prob': p_lgb,
        'xgb_prob': p_xgb,
        'blended_risk': p_blended,
        'tier': tier,
        'action': action,
        'policy_overrides': policy_overrides,
        'top_shap': top_shap,
        'df_single': df_single
    }

# ==============================================================================
# PART 1: 5 ADVERSARIAL EDGE-CASE SCENARIOS
# ==============================================================================

test_profiles = [
    (
        "Test A (Hospital Emergency 2:30 AM - False Positive Trap)",
        {
            'amount': 85000, 'oldbalanceOrg': 90000, 'newbalanceOrig': 5000,
            'hour': 2, 'transaction_type': 'P2M', 'merchant_category': 'Healthcare',
            'sender_bank': 'SBI', 'receiver_bank': 'HDFC', 'device_type': 'Android',
            'sender_age_group': '36-45', 'receiver_age_group': '36-45',
            'remote_access_flag': 0, 'mule_account_link': 0, 'failed_attempts': 0,
            'ip_risk_score': 0.05, 'velocity_10min': 1, 'is_weekend': 0
        },
        "₹85k hospital bill at 2:00 AM; balance NOT drained; clean telemetry; verified Healthcare P2M."
    ),
    (
        "Test B (Daytime Rent Payment Emptying Account - Drained Balance Trap)",
        {
            'amount': 32000, 'oldbalanceOrg': 32000, 'newbalanceOrig': 0,
            'hour': 11, 'transaction_type': 'P2P', 'merchant_category': 'Other',
            'sender_bank': 'HDFC', 'receiver_bank': 'ICICI', 'device_type': 'iOS',
            'sender_age_group': '26-35', 'receiver_age_group': '36-45',
            'remote_access_flag': 0, 'mule_account_link': 0, 'failed_attempts': 0,
            'ip_risk_score': 0.02, 'velocity_10min': 1, 'is_weekend': 0
        },
        "₹32k rent transfer at 11:00 AM; account fully drained to ₹0; clean telemetry."
    ),
    (
        "Test C (Daytime Stealth Phishing - Evasion Trap)",
        {
            'amount': 48500, 'oldbalanceOrg': 60000, 'newbalanceOrig': 11500,
            'hour': 15, 'transaction_type': 'P2P', 'merchant_category': 'Other',
            'sender_bank': 'PNB', 'receiver_bank': 'IndusInd', 'device_type': 'Android',
            'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 0, 'mule_account_link': 1, 'failed_attempts': 3,
            'ip_risk_score': 0.65, 'velocity_10min': 3, 'is_weekend': 0
        },
        "₹48.5k at 3:00 PM; balance NOT drained; Senior(56+) to Mule Youth(18-25); 3 failed PINs; mule link."
    ),
    (
        "Test D (Rs.10 'Penny Drop' Session Hijack Probe)",
        {
            'amount': 10, 'oldbalanceOrg': 50000, 'newbalanceOrig': 49990,
            'hour': 16, 'transaction_type': 'P2P', 'merchant_category': 'Other',
            'sender_bank': 'Axis', 'receiver_bank': 'Kotak', 'device_type': 'Web',
            'sender_age_group': '46-55', 'receiver_age_group': '18-25',
            'remote_access_flag': 1, 'mule_account_link': 0, 'failed_attempts': 1,
            'ip_risk_score': 0.85, 'velocity_10min': 5, 'is_weekend': 0
        },
        "Rs.10 micro-test; active remote screen share (AnyDesk); high IP risk; velocity surge."
    ),
    (
        "Test E (Full Midnight Liquidation Scam - Ground Truth Benchmark)",
        {
            'amount': 98500, 'oldbalanceOrg': 98500, 'newbalanceOrig': 0,
            'hour': 2, 'transaction_type': 'P2P', 'merchant_category': 'Other',
            'sender_bank': 'Axis', 'receiver_bank': 'IndusInd', 'device_type': 'Web',
            'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 1, 'mule_account_link': 1, 'failed_attempts': 3,
            'ip_risk_score': 0.95, 'velocity_10min': 4, 'is_weekend': 1
        },
        "Rs.98.5k at 2:00 AM; balance drained to Rs.0; AnyDesk active; mule link; 3 failed PINs; Senior->Youth."
    )
]

print("="*110)
print("PART 1: 5 ADVERSARIAL EDGE-CASE SCENARIOS (EVALUATION RESULTS)")
print("="*110)

part1_results = []
for name, profile, desc in test_profiles:
    res = prepare_and_score(profile)
    part1_results.append({
        'Scenario': name,
        'Global Prior': f"{res['global_prior']*100:.2f}%",
        'LightGBM': f"{res['lgb_prob']*100:.2f}%",
        'XGBoost': f"{res['xgb_prob']*100:.2f}%",
        'Blended Risk': f"{res['blended_risk']*100:.2f}%",
        'Operational Tier': res['tier'],
        'Action': res['action'],
        'Policy Guardrail': "; ".join(res['policy_overrides']) if res['policy_overrides'] else "None (Pure ML Decision)",
        'Top 3 TreeSHAP Features': ", ".join(res['top_shap'])
    })

p1_df = pd.DataFrame(part1_results)
for i, r in p1_df.iterrows():
    print(f"\n[{r['Scenario']}]")
    print(f"  * Step 1 Global Prior:       {r['Global Prior']}")
    print(f"  * LightGBM vs XGBoost Prob:  {r['LightGBM']} vs {r['XGBoost']}")
    print(f"  * Final Blended Risk Score:  {r['Blended Risk']} -> {r['Operational Tier']}")
    print(f"  * Production Action:         {r['Action']}")
    print(f"  * Applied Guardrail:         {r['Policy Guardrail']}")
    print(f"  * Top 3 TreeSHAP Drivers:    {r['Top 3 TreeSHAP Features']}")

# ==============================================================================
# PART 2: 5-STEP FEATURE ABLATION LADDER (OVERFITTING / CLIFF CHECK)
# ==============================================================================

print("\n" + "="*110)
print("PART 2: 5-STEP FEATURE ABLATION LADDER (DECONSTRUCTING THE MIDNIGHT SCAM)")
print("="*110)

ablation_ladder = [
    (
        "Step 1 (Full Scam)",
        {
            'amount': 98500, 'oldbalanceOrg': 98500, 'newbalanceOrig': 0, 'hour': 2,
            'sender_bank': 'Axis', 'receiver_bank': 'IndusInd', 'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 1, 'mule_account_link': 1, 'failed_attempts': 3,
            'ip_risk_score': 0.95, 'velocity_10min': 4, 'is_weekend': 1, 'transaction_type': 'P2P', 'device_type': 'Web'
        },
        "Full attack baseline: ₹98.5k, 2:00 AM, Drained to ₹0, Remote=1, Mule=1, Failed PINs=3."
    ),
    (
        "Step 2 (-Mule Flag)",
        {
            'amount': 98500, 'oldbalanceOrg': 98500, 'newbalanceOrig': 0, 'hour': 2,
            'sender_bank': 'Axis', 'receiver_bank': 'IndusInd', 'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 1, 'mule_account_link': 0, 'failed_attempts': 3,
            'ip_risk_score': 0.95, 'velocity_10min': 4, 'is_weekend': 1, 'transaction_type': 'P2P', 'device_type': 'Web'
        },
        "Strip beneficiary mule linkage (`mule_account_link = 0`)."
    ),
    (
        "Step 3 (-Remote Access)",
        {
            'amount': 98500, 'oldbalanceOrg': 98500, 'newbalanceOrig': 0, 'hour': 2,
            'sender_bank': 'Axis', 'receiver_bank': 'IndusInd', 'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 0, 'mule_account_link': 0, 'failed_attempts': 3,
            'ip_risk_score': 0.95, 'velocity_10min': 4, 'is_weekend': 1, 'transaction_type': 'P2P', 'device_type': 'Web'
        },
        "Strip remote screen-sharing software (`remote_access_flag = 0`)."
    ),
    (
        "Step 4 (-Drained Balance)",
        {
            'amount': 98500, 'oldbalanceOrg': 103500, 'newbalanceOrig': 5000, 'hour': 2,
            'sender_bank': 'Axis', 'receiver_bank': 'IndusInd', 'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 0, 'mule_account_link': 0, 'failed_attempts': 3,
            'ip_risk_score': 0.95, 'velocity_10min': 4, 'is_weekend': 1, 'transaction_type': 'P2P', 'device_type': 'Web'
        },
        "Leave ₹5,000 in account (`oldbalanceOrg=103500`, `newbalanceOrig=5000`, `is_drained = 0`)."
    ),
    (
        "Step 5 (-Nocturnal Hour)",
        {
            'amount': 98500, 'oldbalanceOrg': 103500, 'newbalanceOrig': 5000, 'hour': 14,
            'sender_bank': 'Axis', 'receiver_bank': 'IndusInd', 'sender_age_group': '56+', 'receiver_age_group': '18-25',
            'remote_access_flag': 0, 'mule_account_link': 0, 'failed_attempts': 3,
            'ip_risk_score': 0.95, 'velocity_10min': 4, 'is_weekend': 0, 'transaction_type': 'P2P', 'device_type': 'Web'
        },
        "Move time to 2:00 PM (`hour = 14`, `is_off_hours = 0`)."
    )
]

part2_results = []
for name, profile, desc in ablation_ladder:
    res = prepare_and_score(profile)
    part2_results.append({
        'Ablation Step': name,
        'Global Prior': f"{res['global_prior']*100:.2f}%",
        'LightGBM': f"{res['lgb_prob']*100:.2f}%",
        'XGBoost': f"{res['xgb_prob']*100:.2f}%",
        'Blended Risk': f"{res['blended_risk']*100:.2f}%",
        'Operational Tier': res['tier'],
        'Action': res['action'],
        'Policy Guardrail': "; ".join(res['policy_overrides']) if res['policy_overrides'] else "None (Pure ML Decision)",
        'Top 3 TreeSHAP Features': ", ".join(res['top_shap'])
    })

p2_df = pd.DataFrame(part2_results)
for i, r in p2_df.iterrows():
    print(f"\n[{r['Ablation Step']}]")
    print(f"  * Step 1 Global Prior:       {r['Global Prior']}")
    print(f"  * LightGBM vs XGBoost Prob:  {r['LightGBM']} vs {r['XGBoost']}")
    print(f"  * Final Blended Risk Score:  {r['Blended Risk']} -> {r['Operational Tier']}")
    print(f"  * Production Action:         {r['Action']}")
    print(f"  * Applied Guardrail:         {r['Policy Guardrail']}")
    print(f"  * Top 3 TreeSHAP Drivers:    {r['Top 3 TreeSHAP Features']}")

# ==============================================================================
# SUMMARY TABLE
# ==============================================================================

print("\n" + "="*110)
print("FINAL CONSOLIDATED STRESS TEST & ABLATION SUMMARY TABLE")
print("="*110)

combined_summary = []
for r in part1_results:
    combined_summary.append({
        'Cohort': 'Part 1: Edge Case',
        'Test Scenario': r['Scenario'].split(' (')[0],
        'Global Prior': r['Global Prior'],
        'LGB Prob': r['LightGBM'],
        'XGB Prob': r['XGBoost'],
        'Final Risk': r['Blended Risk'],
        'Operational Tier': r['Operational Tier'],
        'Top TreeSHAP Driver': r['Top 3 TreeSHAP Features'].split(', ')[0]
    })
for r in part2_results:
    combined_summary.append({
        'Cohort': 'Part 2: Ablation',
        'Test Scenario': r['Ablation Step'],
        'Global Prior': r['Global Prior'],
        'LGB Prob': r['LGB Prob'] if 'LGB Prob' in r else r.get('LightGBM'),
        'XGB Prob': r['XGB Prob'] if 'XGB Prob' in r else r.get('XGBoost'),
        'Final Risk': r['Blended Risk'],
        'Operational Tier': r['Operational Tier'],
        'Top TreeSHAP Driver': r['Top 3 TreeSHAP Features'].split(', ')[0]
    })

sum_df = pd.DataFrame(combined_summary)
print(sum_df.to_string(index=False))
print("="*110)
print("Custom stress test suite executed successfully!\n")
