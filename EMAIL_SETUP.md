# Email Setup Guide

## Option 1: Resend (Recommended - Easiest)

### Steps:
1. Go to https://resend.com
2. Sign up (free account)
3. Create an API key from the dashboard
4. Go to your Netlify project settings
5. Add environment variables:
   - RESEND_API_KEY = your_api_key_here
   - CONTACT_EMAIL = satyajitmishra00007@gmail.com
6. Redeploy your site

**That's it!** Emails will now be received.

---

## Option 2: EmailJS (Alternative - Client-Side, No Backend Needed)

### Steps:
1. Go to https://www.emailjs.com
2. Sign up (free)
3. Create a new service (connect your email)
4. Create an email template
5. Get your Service ID, Template ID, and Public Key
6. Add this to your script.js:

```javascript
emailjs.init("YOUR_PUBLIC_KEY");

document.getElementById('contact-form').addEventListener('submit', async function (e) {
  e.preventDefault();
  
  const templateParams = {
    to_email: "satyajitmishra00007@gmail.com",
    from_name: this.name.value,
    from_email: this.email.value,
    message: this.message.value
  };
  
  emailjs.send("YOUR_SERVICE_ID", "YOUR_TEMPLATE_ID", templateParams)
    .then(function(response) {
      alert('Email sent successfully!');
    }, function(error) {
      alert('Failed to send email: ' + error);
    });
});
```

---

## Option 3: FormSubmit (Simplest - No Configuration)

Just change your form action:
```html
<form action="https://formsubmit.co/satyajitmishra00007@gmail.com" method="POST">
  <!-- your form fields -->
</form>
```

---

## How to Check Visitor Count:
1. Open your portfolio in browser
2. Go to footer - you'll see "Visitors: X"
3. Each page load increments the count
4. Visit https://countapi.xyz to manage counts

Your current counter URL: https://api.countapi.xyz/hit/satyajit-portfolio/main
