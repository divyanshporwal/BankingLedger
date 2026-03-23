const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Banking System" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(username, name){
   const subject = "Welcome to Banking System";
   const text = `Hello ${name} \n\nThankyou for registering in our banking System. We are excited to have you on board! \n\nBest regards, \nThe Baking System Team`
   const html= `<p>Hello ${name},</p><p>Thankyou for registering in our banking System. We are excited to have you on board! </p><p><Best regards, \nThe Baking System Team</p>`
   await sendEmail(username,subject,text,html);
}

async function sendTransactionEmail(userEmail,name,amount,toAccount){
    const subject = "Transaction Alert";  
    const text = `Hello ${name} \n\nYou have successfully transferred $${amount} to account ${toAccount}. If you did not authorize this transaction, please contact our support team immediately. \n\nBest regards, \nThe Baking System Team`
    const html = `<p>Hello ${name},</p><p>You have successfully transferred $${amount} to account ${toAccount}. If you did not authorize this transaction, please contact our support team immediately.</p><p>Best regards, \nThe Baking System Team</p>`
    await sendEmail(userEmail,subject,text,html);
}

async function sendTransactionfailedEmail(userEmail,name,amount,toAccount){
    const subject = "Transaction Failed Alert";  
    const text = `Hello ${name} \n\nYour transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again. If you continue to experience issues, please contact our support team. \n\nBest regards, \nThe Baking System Team`
    const html = `<p>Hello ${name},</p><p>Your transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again. If you continue to experience issues, please contact our support team.</p><p>Best regards, \nThe Baking System Team</p>`
    await sendEmail(userEmail,subject,text,html);
}

module.exports = {
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionfailedEmail
};