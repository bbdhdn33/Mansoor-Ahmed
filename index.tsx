// FIX: Declare AOS to inform TypeScript that it's a global variable, resolving "Cannot find name 'AOS'".
declare var AOS: any;
// FIX: Declare firebase to inform TypeScript that it's a global variable, resolving "Cannot find name 'firebase'".
declare var firebase: any;

// Initialize Animate on Scroll (AOS) library
AOS.init({
    duration: 800,
    once: true,
});

// --- Firebase Configuration ---
// IMPORTANT: Replace the placeholder values below with your actual Firebase project configuration.
// You can find this in your Firebase project settings.
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// --- Smooth Scrolling for Anchor Links ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        if (href) {
            document.querySelector(href)?.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});


// --- "Thank You" Modal Logic ---
const thankYouModal = document.getElementById('thank-you-modal');
const closeButton = document.querySelector('#thank-you-modal .close-button');

const closeModal = () => {
    if (thankYouModal) {
        (thankYouModal as HTMLElement).style.display = 'none';
    }
}
const openModal = () => {
     if (thankYouModal) {
        (thankYouModal as HTMLElement).style.display = 'flex';
    }
}

if (closeButton) {
    closeButton.addEventListener('click', closeModal);
}


// Close modal if user clicks outside the content area
window.addEventListener('click', (event) => {
    if (event.target == thankYouModal) {
        closeModal();
    }
});


// --- Contact Form Submission ---
// FIX: Cast contactForm to HTMLFormElement to access form-specific properties ('name', 'email', 'message'), resolving property access errors.
const contactForm = document.getElementById('contact-form') as HTMLFormElement;
// FIX: Cast submitBtn to HTMLButtonElement to access the 'disabled' property, resolving property access errors.
const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;


contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // FIX: Access form elements via the `elements` collection to avoid type errors and correctly retrieve input values.
    const name = (contactForm.elements.namedItem('name') as HTMLInputElement).value;
    const email = (contactForm.elements.namedItem('email') as HTMLInputElement).value;
    const message = (contactForm.elements.namedItem('message') as HTMLTextAreaElement).value;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
        // Save form data to Firestore
        await db.collection('messages').add({
            name: name,
            email: email,
            message: message,
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        // Show success modal
        contactForm.reset();
        openModal();

        /**
         * NOTE on Sending Emails:
         * To send this data as an email to bbdhdn33@gmail.com, the recommended and secure approach
         * is to use a Firebase Cloud Function. You would set up a function that triggers whenever a
         * new document is added to the 'messages' collection. This function would then use a service
         * like Nodemailer or SendGrid to send the email from the backend, protecting your credentials.
         * Direct email sending from the client-side is not secure.
        */

    } catch (error) {
        console.error("Error adding document: ", error);
        alert('Sorry, there was an error sending your message. Please try again later.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
    }
});
