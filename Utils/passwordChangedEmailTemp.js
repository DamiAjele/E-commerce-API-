const passwordChangedTemplate = ({ name }) => {
  return `
<div>
   <p> Dear, ${name} </p>
   <p> Your password has been changed successfully </P>
   </br>
   <p> Thanks </p>
</div>
`;
};

export default passwordChangedTemplate;
