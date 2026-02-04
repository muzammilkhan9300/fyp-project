// backend/routes/paymentGateways/jazzcash.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');

// JazzCash Payment Integration
router.post('/jazzcash/create-payment', async (req, res) => {
  try {
    const { amount, customerEmail, customerPhone, description, returnUrl } = req.body;

    // JazzCash credentials (should be in environment variables)
    const jazzcashConfig = {
      merchantId: process.env.JAZZCASH_MERCHANT_ID,
      password: process.env.JAZZCASH_PASSWORD,
      integritySalt: process.env.JAZZCASH_INTEGRITY_SALT,
      baseUrl: process.env.JAZZCASH_BASE_URL || 'https://sandbox.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase'
    };

    // Generate unique transaction ID
    const pp_TxnRefNo = 'T' + Date.now();
    const pp_Amount = amount * 100; // Convert to paisas
    const pp_BillReference = `inv-${Date.now()}`;

    // Create integrity hash
    const integrityData = `${jazzcashConfig.integritySalt}&${pp_Amount}&${jazzcashConfig.merchantId}&${pp_BillReference}&${jazzcashConfig.password}&${pp_TxnRefNo}&${returnUrl}`;
    const pp_SecureHash = crypto.createHash('md5').update(integrityData).digest('hex');

    const paymentData = {
      pp_Version: '2.0',
      pp_TxnType: 'MPAY',
      pp_Language: 'EN',
      pp_MerchantID: jazzcashConfig.merchantId,
      pp_SubMerchantID: '',
      pp_Password: jazzcashConfig.password,
      pp_BankID: '',
      pp_ProductID: '',
      pp_TxnRefNo: pp_TxnRefNo,
      pp_Amount: pp_Amount.toString(),
      pp_TxnCurrency: 'PKR',
      pp_TxnDateTime: new Date().toISOString().replace(/[-:]/g, '').split('.')[0],
      pp_BillReference: pp_BillReference,
      pp_Description: description,
      pp_TxnExpiryDateTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0],
      pp_ReturnURL: returnUrl,
      pp_SecureHash: pp_SecureHash,
      ppmpf_1: customerEmail,
      ppmpf_2: customerPhone,
      ppmpf_3: '',
      ppmpf_4: '',
      ppmpf_5: ''
    };

    res.json({
      success: true,
      paymentUrl: jazzcashConfig.baseUrl,
      paymentData: paymentData,
      transactionId: pp_TxnRefNo
    });

  } catch (error) {
    console.error('JazzCash payment error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Payment gateway error' 
    });
  }
});

// JazzCash Payment Callback
router.post('/jazzcash/callback', async (req, res) => {
  try {
    const responseData = req.body;
    
    // Verify response integrity
    const integrityData = `${process.env.JAZZCASH_INTEGRITY_SALT}&${responseData.pp_Amount}&${responseData.pp_BillReference}&${responseData.pp_MerchantID}&${responseData.pp_Password}&${responseData.pp_ResponseCode}&${responseData.pp_ResponseMessage}&${responseData.pp_RetreivalReferenceNo}&${responseData.pp_SettlementExpiry}&${responseData.pp_TxnCurrency}&${responseData.pp_TxnDateTime}&${responseData.pp_TxnRefNo}&${responseData.pp_BankID}`;
    
    const expectedHash = crypto.createHash('md5').update(integrityData).digest('hex');
    
    if (expectedHash !== responseData.pp_SecureHash) {
      return res.status(400).json({ success: false, error: 'Invalid response hash' });
    }

    // Process payment response
    if (responseData.pp_ResponseCode === '000') {
      // Payment successful
      // Update your payment record in database
      console.log('Payment successful:', responseData.pp_TxnRefNo);
      
      res.json({ 
        success: true, 
        message: 'Payment completed successfully',
        transactionId: responseData.pp_TxnRefNo,
        amount: responseData.pp_Amount / 100 // Convert back to rupees
      });
    } else {
      // Payment failed
      console.log('Payment failed:', responseData.pp_ResponseMessage);
      
      res.json({ 
        success: false, 
        error: responseData.pp_ResponseMessage 
      });
    }

  } catch (error) {
    console.error('JazzCash callback error:', error);
    res.status(500).json({ success: false, error: 'Callback processing error' });
  }
});

module.exports = router;