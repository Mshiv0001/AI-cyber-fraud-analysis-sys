const isDev = import.meta.env.DEV;
const rawBase = import.meta.env.VITE_API_URL || (isDev ? 'http://localhost:5000' : 'https://ai-cyber-fraud-analysis-sys.onrender.com');
const API_BASE_URL = rawBase.replace(/\/+$/, '');

/**
 * Check health of Flask ML backend
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) {
      throw new Error(`Backend returned status ${response.status}`);
    }
    const data = await response.json();
    return { success: true, ...data };
  } catch (err) {
    console.warn('FraudGuard backend health check error:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Format user transaction inputs into UPI fraud model parameters
 * and send to POST /api/predict
 */
export async function predictTransaction(input) {
  const amt = Number(input.amount ?? 0);
  const oldOrg = Number(input.oldbalanceOrg ?? 25000);
  const newOrg = input.newbalanceOrig !== undefined ? Number(input.newbalanceOrig) : Math.max(0, oldOrg - amt);
  const oldDest = Number(input.oldbalanceDest ?? 5000);
  const newDest = input.newbalanceDest !== undefined ? Number(input.newbalanceDest) : oldDest + amt;

  const payload = {
    ...input,
    amount: amt,
    oldbalanceOrg: oldOrg,
    newbalanceOrig: newOrg,
    oldbalanceDest: oldDest,
    newbalanceDest: newDest,
    transaction_type: input.transaction_type || input.type || 'P2M',
    sender_bank: input.sender_bank || 'SBI',
    receiver_bank: input.receiver_bank || 'SBI',
    merchant_category: input.merchant_category || 'Other',
    hour: input.hour !== undefined ? Number(input.hour) : (input.step ? Number(input.step) % 24 : 14),
    state: input.state || 'Maharashtra',
    device_type: input.device_type || 'Android',
    network_type: input.network_type || '4G',
    sender_age_group: input.sender_age_group || '26-35',
    receiver_age_group: input.receiver_age_group || '26-35',
    remote_access_flag: input.remote_access_flag ? 1 : 0,
    mule_account_link: input.mule_account_link ? 1 : 0,
    failed_attempts: Number(input.failed_attempts ?? 0),
    ip_risk_score: Number(input.ip_risk_score ?? 15),
    velocity_10min: Number(input.velocity_10min ?? 1),
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Prediction failed with status ${response.status}`);
    }

    return {
      success: true,
      data,
      payload,
    };
  } catch (err) {
    console.error('Prediction API call failed:', err);
    return {
      success: false,
      error: err.message || 'Failed to connect to backend.',
    };
  }
}

/**
 * Send batch of transactions to POST /api/predict/batch
 */
export async function predictBatch(transactions) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/predict/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(transactions),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || `Batch prediction failed with status ${response.status}`);
    }

    return { success: true, data };
  } catch (err) {
    console.error('Batch prediction failed:', err);
    return { success: false, error: err.message };
  }
}

/**
 * Fetch all transactions from SQLite backend database
 */
export async function getTransactions() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/transactions`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, transactions: data.transactions || [] };
  } catch (err) {
    console.warn('Failed to fetch transactions from backend:', err.message);
    return { success: false, error: err.message, transactions: [] };
  }
}

/**
 * Save a newly scored transaction permanently to SQLite database
 */
export async function saveTransaction(tx) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(tx),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, transaction: data.transaction };
  } catch (err) {
    console.warn('Failed to save transaction to backend:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Update transaction status in SQLite database
 */
export async function updateTransactionStatus(txId, status) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/transactions/${txId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, ...data };
  } catch (err) {
    console.warn('Failed to update transaction status in backend:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Fetch fraud investigation cases from SQLite backend database
 */
export async function getCases(limit = 50) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/cases?limit=${limit}`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, cases: data.cases || [] };
  } catch (err) {
    console.warn('Failed to fetch cases from backend:', err.message);
    return { success: false, error: err.message, cases: [] };
  }
}

/**
 * Create a new case in the backend
 */
export async function createCase(caseData) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/cases`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(caseData),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, ...data };
  } catch (err) {
    console.warn('Failed to create case in backend:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Update case investigation status in backend
 */
export async function updateCaseStatus(caseId, status) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/cases/${caseId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, ...data };
  } catch (err) {
    console.warn('Failed to update case status in backend:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Fetch dynamic analytics summary aggregated from SQLite
 */
export async function getAnalyticsSummary() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analytics/summary`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, ...data };
  } catch (err) {
    console.warn('Failed to fetch analytics summary:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Login analyst through backend auth
 */
export async function loginUser(email, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Authentication failed');
    }
    return { success: true, ...data };
  } catch (err) {
    console.warn('Authentication request failed:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Fetch current ML fraud decision threshold
 */
export async function getThreshold() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/threshold`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    return { success: true, ...data };
  } catch (err) {
    console.warn('Failed to fetch threshold:', err.message);
    return { success: false, error: err.message, threshold: 0.50 };
  }
}

/**
 * Calibrate ML decision threshold live
 */
export async function updateThreshold(threshold) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/threshold`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ threshold }),
    });
    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to update threshold');
    }
    return { success: true, ...data };
  } catch (err) {
    console.warn('Failed to update threshold:', err.message);
    return { success: false, error: err.message };
  }
}

/**
 * Lodge an NCRP 1930 dispute against frozen point-in-time snapshot
 */
export async function lodgeDispute1930(txId) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/disputes/1930`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({ tx_id: txId }),
    });
    const data = await response.json();
    return data;
  } catch (err) {
    console.warn('Failed to lodge 1930 dispute:', err.message);
    return { success: false, error: err.message };
  }
}
