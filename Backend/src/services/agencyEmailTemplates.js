export const agencyRegistrationSuccessTemplate = (data) => {
  return `
<body style="margin:0;padding:0;background:#f4f6f9;font-family:Arial,sans-serif;">

<div style="max-width:700px;margin:30px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 5px 15px rgba(0,0,0,.1);">

<div style="background:#0d1b4c;padding:30px;text-align:center;">

<img
src="https://firebasestorage.googleapis.com/v0/b/carzi-holidays-f4be3.firebasestorage.app/o/cabroute.png?alt=media&token=95b650b2-4ab7-4351-97f1-be19b13cdd05"
style="width:170px;">

<h2 style="color:white;margin-top:20px;">
Agency Registration Successful
</h2>

</div>

<div style="padding:35px;">

<p>Hello <b>${data.ownerName}</b>,</p>

<p>
Congratulations! Your agency has been successfully registered with <b>Cab Route</b>.
</p>

<table style="width:100%;border-collapse:collapse;margin-top:25px;">

<tr><td><b>Agency Name</b></td><td>${data.agencyName}</td></tr>
<tr><td><b>Owner</b></td><td>${data.ownerName}</td></tr>
<tr><td><b>Email</b></td><td>${data.officeEmail}</td></tr>
<tr><td><b>Mobile</b></td><td>${data.primaryMobile}</td></tr>
<tr><td><b>Business Type</b></td><td>${data.businessType}</td></tr>
<tr><td><b>Country</b></td><td>${data.country}</td></tr>
<tr><td><b>State</b></td><td>${data.state}</td></tr>
<tr><td><b>City</b></td><td>${data.city}</td></tr>
<tr><td><b>Date</b></td><td>${data.registrationDate}</td></tr>

</table>

<div style="margin-top:35px;text-align:center;">

<a
href="href="http://localhost:5173/login"
style="background:#0d6efd;color:white;padding:14px 30px;text-decoration:none;border-radius:6px;font-weight:bold;">

Login Portal

</a>

</div>

<p style="margin-top:40px;">
Thank you for choosing Cab Route.
</p>

</div>

<div style="background:#f5f5f5;padding:18px;text-align:center;font-size:12px;color:#666;">
© 2026 Cab Route. All Rights Reserved.
</div>

</div>

</body>
`;
};

export const adminAgencyRegistrationTemplate = (data) => {
return `
<!DOCTYPE html>

<html>

<body style="margin:0;background:#f4f6f9;font-family:Arial,sans-serif;">

<div style="max-width:700px;margin:30px auto;background:#fff;border-radius:12px;overflow:hidden;">

<div style="background:#0d1b4c;padding:25px;text-align:center;">

<img
src="https://firebasestorage.googleapis.com/v0/b/carzi-holidays-f4be3.firebasestorage.app/o/cabroute.png?alt=media&token=95b650b2-4ab7-4351-97f1-be19b13cdd05"
style="width:170px;">

<h2 style="color:white;">
New Agency Registration
</h2>

</div>

<div style="padding:30px;">

<p>A new agency has registered.</p>

<table style="width:100%;border-collapse:collapse;">

<tr><td><b>Agency</b></td><td>${data.agencyName}</td></tr>
<tr><td><b>Owner</b></td><td>${data.ownerName}</td></tr>
<tr><td><b>Email</b></td><td>${data.officeEmail}</td></tr>
<tr><td><b>Phone</b></td><td>${data.primaryMobile}</td></tr>
<tr><td><b>Business Type</b></td><td>${data.businessType}</td></tr>
<tr><td><b>Nature</b></td><td>${data.natureOfBusiness}</td></tr>
<tr><td><b>Address</b></td><td>${data.address}</td></tr>
<tr><td><b>Country</b></td><td>${data.country}</td></tr>
<tr><td><b>State</b></td><td>${data.state}</td></tr>
<tr><td><b>City</b></td><td>${data.city}</td></tr>
<tr><td><b>Pincode</b></td><td>${data.pincode}</td></tr>
<tr><td><b>Website</b></td><td>${data.website}</td></tr>
<tr><td><b>Registered On</b></td><td>${data.registrationDate}</td></tr>

</table>

<br>

<p><b>Uploaded Documents Received:</b></p>

<ul>
<li>Profile Photo</li>
<li>Selfie</li>
<li>Company Registration</li>
<li>Company PAN</li>
</ul>

</div>

</div>

</body>

</html>
`;
};