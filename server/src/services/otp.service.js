const axios = require('axios')

const sendOTP = async (phone) => {
  try {
    if (process.env.NODE_ENV === 'development') {
      const testOTP = Math.floor(100000 + Math.random() * 900000).toString()
      console.log(`\n🔐 OTP for ${phone}: ${testOTP}\n`)
      global.testOTPs = global.testOTPs || {}
      global.testOTPs[phone] = testOTP
      try {
        await axios.get('https://control.msg91.com/api/v5/otp', {
          params: {
            template_id: process.env.MSG91_TEMPLATE_ID,
            mobile: `91${phone}`,
            authkey: process.env.MSG91_AUTH_KEY,
            otp_expiry: process.env.MSG91_OTP_EXPIRY || 5,
            otp: testOTP
          }
        })
      } catch (e) {
        console.log('SMS failed, use terminal OTP above')
      }
      return { type: 'success', message: 'OTP sent' }
    }

    const response = await axios.get('https://control.msg91.com/api/v5/otp', {
      params: {
        template_id: process.env.MSG91_TEMPLATE_ID,
        mobile: `91${phone}`,
        authkey: process.env.MSG91_AUTH_KEY,
        otp_expiry: process.env.MSG91_OTP_EXPIRY || 5
      }
    })
    return response.data
  } catch (error) {
    const err = new Error('Failed to send OTP')
    err.status = 500
    throw err
  }
}

const verifyOTP = async (phone, otp) => {
  try {
    if (process.env.NODE_ENV === 'development') {
      global.testOTPs = global.testOTPs || {}
      if (global.testOTPs[phone] === otp) {
        delete global.testOTPs[phone]
        return { type: 'success', message: 'OTP verified' }
      }
      return { type: 'error', message: 'Invalid OTP' }
    }

    const response = await axios.get('https://control.msg91.com/api/v5/otp/verify', {
      params: {
        mobile: `91${phone}`,
        otp,
        authkey: process.env.MSG91_AUTH_KEY
      }
    })
    return response.data
  } catch (error) {
    const err = new Error('Failed to verify OTP')
    err.status = 500
    throw err
  }
}

const resendOTP = async (phone) => {
  try {
    const response = await axios.get('https://control.msg91.com/api/v5/otp/retry', {
      params: {
        mobile: `91${phone}`,
        authkey: process.env.MSG91_AUTH_KEY,
        retrytype: 'text'
      }
    })
    return response.data
  } catch (error) {
    const err = new Error('Failed to resend OTP')
    err.status = 500
    throw err
  }
}

module.exports = { sendOTP, verifyOTP, resendOTP }
