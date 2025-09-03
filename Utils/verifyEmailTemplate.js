const verifyEmailTemplate = ({ name, url }) => {
  return `
    <p>Hello ${name},</p>
    <p>Thank you for registering with us! Please verify your email address by clicking the link below:</p>
    <a href="${url}" style="display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Verify Email</a>
    `;
};

export default verifyEmailTemplate;
