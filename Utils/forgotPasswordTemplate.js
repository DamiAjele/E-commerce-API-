const forgotPasswordTemplate = ({ name, otp }) => {
  return `
<div>
   <p> Dear, ${name} </p>
   <p> You requested a password reset. Enter the OTP code to reset your 
   password </P>

   <div style= "background:yellow; font-size: 20px">
   ${otp}
   </div> 
   <p> This otp is valid for 10 minutes only. </p>
   </br>
   <p> Thanks </p>
</div>
`;
};

export default forgotPasswordTemplate;
