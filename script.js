import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js";
import { getFirestore, collection, getDocs, getDoc, doc, addDoc, query, where, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-storage.js";
import { getAuth, signInWithEmailAndPassword, signOut } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyAuASq-I1T1Ft7E0FSjeZTpzm4VlpJWsiA",
    authDomain: "promptminds-db.firebaseapp.com",
    projectId: "promptminds-db",
    storageBucket: "promptminds-db.appspot.com",
    messagingSenderId: "890345189233",
    appId: "1:890345189233:web:90ef67a2faa657f694d0d0"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

const ALL_CLIENT_HEADERS = [ "Project", "Date", "Ean Date", "Domain", "Name", "Country", "State", "District", "City", "Zip Code", "Email", "Second Email", "Password", "Mobile Number", "Adsterra Email", "Adsterra Password", "Ammount", "Status", "REG. ID", "Half Payment" ];

const sanitizeHTML = (str) => {
    if (typeof str !== 'string') return str || '';
    const temp = document.createElement('div');
    temp.textContent = str;
    return temp.innerHTML;
};

const HINDI_INTRO_TEXT = `ज़रा सोचिए… सुबह उठकर job पर जाना, दिनभर मेहनत करना, लेकिन महीने के आखिर में फिर भी पैसों की तंगी होना। और अब ऊपर से ये डर – कि AI हर जगह job replace कर रहा है। आज bank में, कल hospital में… और शायद परसों आपके office में। हो सकता है, आपकी job भी risk पर हो। सच कहें, आने वाले सालों में अगर आपके पास अपना Online Earning Source नहीं हुआ, तो survive करना बहुत मुश्किल होगा। लेकिन… यहीं से असली बदलाव शुरू होता है। क्योंकि अब आपके पास मौका है AI से डरने का नहीं, बल्कि AI का इस्तेमाल करके अपनी कमाई बढ़ाने का। और यही काम हम करते हैं Prompt Minds में। सिर्फ़ 7 दिनों में हम आपके लिए बनाएंगे एक Highly Animated, Ultra Premium Website, जो न सिर्फ़ सुंदर दिखेगी, बल्कि आपको रोज़ाना visitors और income दिलाएगी। और सबसे बड़ी बात? ये कोई आम website नहीं होगी। क्योंकि हमारी Team में भारत के Top Engineering Colleges के High-Quality Engineers हैं, जो आपके लिए एकदम World-Class Website design करेंगे। इसमें होगा सब कुछ – Free Premium .com Domain, Ultra Modern Branding, Full SEO Setup, Google Ads Approval, और Secret Earning Strategies। और हाँ, जब तक आपकी साइट पर 500+ Visitors नहीं आते, आपको पूरा payment करने की ज़रूरत ही नहीं। मतलब – result guaranteed. सोचिए ज़रा… जब लोग आपकी Website देखेंगे, तो कहेंगे – “ये तो किसी बड़ी international company की लगती है!” और आप मुस्कुराकर कहेंगे – “Yes, this is my earning website – powered by Prompt Minds.” लेकिन याद रखिए – ऐसा मौका हर किसी को नहीं मिलता। Slots Limited हैं, और हम हर Client को एकदम Premium dedication के साथ serve करते हैं। तो अगर आप चाहते हैं कि कल जब AI jobs replace करे, आपके पास अपना strong earning source पहले से हो, तो आज ही कदम उठाइए। Ab agar aap bhi aisi hi ek powerful website banwana chahte hain, to neeche diye gaye form ko bharein. Hamare founder, Abhinav Kumar, aapse khud call karke baat karenge aur aapke vision ko samjhenge. Dhanyavaad.`;

let globalUtterance = null;
let selectedVoice = null;
let voiceState = 'stopped';

function loadVoices() {
    const voices = speechSynthesis.getVoices();
    if (voices.length > 0) {
        selectedVoice = voices.find(v => v.name.includes('Google') && v.lang.includes('hi')) || 
                        voices.find(v => v.lang === 'hi-IN') || 
                        voices[0];
    }
}

if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = loadVoices;
}
loadVoices();

const updateVoiceUI = () => {
    const stopVoiceBtn = document.getElementById('stop-voice-btn');
    const voiceAssistantBtnIcon = document.querySelector('#voice-assistant-btn i');
    
    if(stopVoiceBtn) {
        const icon = stopVoiceBtn.querySelector('i');
        const textSpan = stopVoiceBtn.querySelector('span');
        
        if (voiceState === 'playing') {
            stopVoiceBtn.style.display = 'inline-flex';
            if(icon) icon.className = 'fas fa-pause-circle';
            if(textSpan) textSpan.innerText = "Pause Audio";
        } else if (voiceState === 'paused') {
            stopVoiceBtn.style.display = 'inline-flex';
            if(icon) icon.className = 'fas fa-play-circle';
            if(textSpan) textSpan.innerText = "Resume Audio";
        } else {
            stopVoiceBtn.style.display = 'none';
        }
    }

    if (voiceAssistantBtnIcon) {
        if (voiceState === 'playing') {
            voiceAssistantBtnIcon.className = 'fas fa-pause-circle';
        } else if (voiceState === 'paused') {
            voiceAssistantBtnIcon.className = 'fas fa-play-circle';
        } else {
            voiceAssistantBtnIcon.className = 'fas fa-microphone';
        }
    }
};

function playAudioInstantly() {
    speechSynthesis.cancel();
    
    globalUtterance = new SpeechSynthesisUtterance(HINDI_INTRO_TEXT);
    globalUtterance.lang = 'hi-IN';
    globalUtterance.rate = 1.0; 
    globalUtterance.pitch = 1.0;
    
    if (selectedVoice) globalUtterance.voice = selectedVoice;

    globalUtterance.onstart = () => {
        voiceState = 'playing';
        updateVoiceUI();
    };
    globalUtterance.onend = () => {
        voiceState = 'stopped';
        updateVoiceUI();
    };
    globalUtterance.onerror = (e) => {
        voiceState = 'stopped';
        updateVoiceUI();
    };

    speechSynthesis.speak(globalUtterance);
}

const toggleSpeech = () => {
    if (!globalUtterance) {
        playAudioInstantly();
        return;
    }

    if (speechSynthesis.speaking && voiceState === 'playing') {
        speechSynthesis.pause();
        voiceState = 'paused';
    } else if (speechSynthesis.paused && voiceState === 'paused') {
        speechSynthesis.resume();
        voiceState = 'playing';
    } else { 
        playAudioInstantly();
    }
    updateVoiceUI();
};

document.addEventListener('DOMContentLoaded', () => {
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 800, once: true, offset: 50 });
    }

    setupCommonUI();
    applyRandomAnimations();

    const mainSection = document.querySelector('main > section');
    if (mainSection) {
        const pageId = mainSection.id;
        
        if (pageId === 'home' || pageId === 'partners') {
            initPartnersPage();
        }
        if (pageId === 'home' || pageId === 'about') {
            initTestimonialsPage();
        }
        
        switch (pageId) {
            case 'home':
                initHomePage();
                initStatsPage();
                initContactPage();
                break;
            case 'contact':
                initContactPage();
                break;
            case 'stats':
                initStatsPage();
                break;
            case 'client-portal-page':
                initClientPortal();
                break;
        }
    }
});

function setupCommonUI() {
    const header = document.querySelector('header');
    
    window.addEventListener('scroll', () => {
        if(header) {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        }
    });

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    if (mobileMenuBtn && header) {
        mobileMenuBtn.addEventListener('click', () => {
            header.classList.toggle('nav-active');
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                if (header.classList.contains('nav-active')) {
                    icon.className = 'fas fa-times';
                } else {
                    icon.className = 'fas fa-bars';
                }
            }
        });
        
        const navLinks = document.querySelectorAll('header nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                header.classList.remove('nav-active');
                const icon = mobileMenuBtn.querySelector('i');
                if(icon) icon.className = 'fas fa-bars';
            });
        });
    }

    const themeSwitcher = document.getElementById('theme-switcher');
    
    const setTheme = (theme) => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('theme', theme);
        
        if (themeSwitcher) {
            const icon = themeSwitcher.querySelector('i');
            if (icon) {
                icon.className = theme === 'dark' ? 'fa-solid fa-moon' : 'fa-solid fa-sun';
            }
        }
    };
    
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);

    if (themeSwitcher) {
        themeSwitcher.addEventListener('click', () => {
            const currentTheme = document.documentElement.dataset.theme;
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            setTheme(newTheme);
        });
    }

    const langBtns = document.querySelectorAll('.lang-btn');
    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            
            document.querySelectorAll('.lang-en').forEach(el => {
                el.style.display = lang === 'en' ? '' : 'none';
            });
            document.querySelectorAll('.lang-hi').forEach(el => {
                el.style.display = lang === 'hi' ? '' : 'none';
            });
            
            langBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            localStorage.setItem('language', lang);
        });
    });

    // script.js - Updated Welcome Screen Logic
const welcomeScreen = document.getElementById('welcome-screen');
const getStartedBtn = document.getElementById('get-started-btn');

if (welcomeScreen && getStartedBtn) {
    getStartedBtn.addEventListener('click', () => {
        // 1. Play Audio
        playAudioInstantly();

        // 2. Dhamakedar Confetti Animation (Flower Rain effect)
        var duration = 3 * 1000; // 3 seconds
        var end = Date.now() + duration;

        (function frame() {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#1b98e0', '#32de84', '#9b59b6', '#ffffff'] // Your theme colors
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#1b98e0', '#32de84', '#9b59b6', '#ffffff']
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());

        // 3. Smooth Fade Out
        welcomeScreen.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        welcomeScreen.style.opacity = '0';
        welcomeScreen.style.transform = 'scale(1.1)'; // Slight zoom out effect
        
        setTimeout(() => { 
            welcomeScreen.remove(); 
            showMainContent();
            
            // 4. Trigger Animations on Main Page
            if (typeof AOS !== 'undefined') {
                AOS.refresh(); 
            }
        }, 800);
    });

    } else {
        showMainContent();
    }

    const voiceBtn = document.getElementById('voice-assistant-btn');
    if(voiceBtn) {
        voiceBtn.addEventListener('click', toggleSpeech);
    }
    
    const stopHeaderBtn = document.getElementById('stop-voice-btn');
    if(stopHeaderBtn) {
        stopHeaderBtn.addEventListener('click', toggleSpeech);
    }

    initChatbot();
}

function showMainContent() {
    document.querySelectorAll('header, main, footer').forEach(el => {
        el.style.display = 'block';
    });
    const chatbotToggle = document.getElementById('chatbot-toggle');
    if(chatbotToggle) chatbotToggle.style.display = 'flex';
    const voiceBtn = document.getElementById('voice-assistant-btn');
    if(voiceBtn) voiceBtn.style.display = 'flex';
}

function applyRandomAnimations() {
    const animClasses = ['anim-slide-left', 'anim-blur-in', 'anim-pop'];
    const titles = document.querySelectorAll('.section-title');
    
    titles.forEach((title, index) => {
        const animClass = animClasses[index % animClasses.length];
        title.classList.add(animClass);
    });
}

function showMessage(container, text, type) {
    if (!container) return;
    container.innerHTML = `<div class="message ${type}">${text}</div>`;
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

function initHomePage() {
    const typeWriterEl = document.getElementById('typewriter-text');
    if (typeWriterEl) {
        const texts = ["Build Websites That Grow.", "Create Brands That Inspire.", "Engineer Solutions That Scale."];
        let textIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        
        const type = () => {
            const currentText = texts[textIndex];
            
            if (isDeleting) {
                typeWriterEl.textContent = currentText.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typeWriterEl.textContent = currentText.substring(0, charIndex + 1);
                charIndex++;
            }
            
            let typeSpeed = isDeleting ? 75 : 150;
            
            if (!isDeleting && charIndex === currentText.length) {
                typeSpeed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                textIndex = (textIndex + 1) % texts.length;
                typeSpeed = 500;
            }
            setTimeout(type, typeSpeed);
        };
        type();
    }
    
    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        question.addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });
}

async function initPartnersPage() {
    const grid = document.getElementById('partners-grid');
    if (!grid) return;
    
    grid.innerHTML = '<p class="loading-text">Loading partners from database...</p>';
    
    try {
        const snapshot = await getDocs(collection(db, "partners"));
        
        if (snapshot.empty) {
            grid.innerHTML = '<p>No partners found at the moment.</p>';
            return;
        }
        
        let htmlContent = '';
        
        snapshot.docs.forEach(doc => {
            const partner = doc.data();
            let photoUrl = partner['Photo URL'];
            if (!photoUrl || !photoUrl.startsWith('http')) {
                const nameEnc = encodeURIComponent(partner['Partner Name']);
                photoUrl = `https://ui-avatars.com/api/?name=${nameEnc}&background=1b98e0&color=fff&size=128`;
            }
            
            htmlContent += `
                <div class="partner-card" data-aos="fade-up">
                    <div class="partner-img-wrapper">
                        <img src="${sanitizeHTML(photoUrl)}" alt="${sanitizeHTML(partner['Partner Name'])}" loading="lazy">
                    </div>
                    <h3>${sanitizeHTML(partner['Partner Name'])}</h3>
                    <div class="ref-id-badge">
                        ID: ${sanitizeHTML(partner['Referral ID'])}
                    </div>
                </div>
            `;
        });
        grid.innerHTML = htmlContent;
    } catch (error) {
        grid.innerHTML = '<p class="error-text">Failed to load partners. Please refresh.</p>';
    }
}

function initContactPage() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const checkRefBtn = document.getElementById('check-referral-btn');
    const refIdInput = document.getElementById('referral-id-input');
    const refResultArea = document.getElementById('referral-result-area');
    const referredByHidden = document.getElementById('referred-by-input');

    // --- NEW: ATTRACTIVE MATH CAPTCHA LOGIC START ---
    const captchaInput = document.getElementById('captcha-input');
    const num1Span = document.getElementById('num1');
    const num2Span = document.getElementById('num2');
    const captchaBox = document.getElementById('captcha-box');
    const refreshBtn = document.getElementById('refresh-captcha');
    let captchaSolution = 0;

    function generateCaptcha() {
        // Ensure elements exist before running logic
        if (!num1Span || !num2Span) return;
        
        // Generate simple numbers (1-10)
        const n1 = Math.floor(Math.random() * 10) + 1;
        const n2 = Math.floor(Math.random() * 9) + 1; 
        captchaSolution = n1 + n2;
        
        // Update the UI
        num1Span.textContent = n1;
        num2Span.textContent = n2;
        if(captchaInput) captchaInput.value = '';
        
        // Remove error/success classes (Reset)
        if(captchaBox) {
            captchaBox.classList.remove('captcha-error');
            captchaBox.classList.remove('captcha-success');
        }
    }
    
    // Generate Captcha when page loads
    generateCaptcha();

    // Add Refresh Button Logic (Rotation Animation)
    if(refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            refreshBtn.style.transform = "rotate(360deg)";
            refreshBtn.style.transition = "transform 0.4s ease";
            setTimeout(() => refreshBtn.style.transform = "rotate(0deg)", 400);
            generateCaptcha();
        });
    }
    // --- NEW: ATTRACTIVE MATH CAPTCHA LOGIC END ---

    // Referral Verification Logic
    if (checkRefBtn) {
        checkRefBtn.addEventListener('click', async () => {
            const refId = refIdInput.value.trim();
            if (!refId) {
                refResultArea.innerHTML = '<span style="color:var(--color-danger)">Please enter an ID.</span>';
                return;
            }
            checkRefBtn.disabled = true;
            checkRefBtn.innerText = 'Checking...';
            
            try {
                const docRef = doc(db, "partners", refId);
                const docSnap = await getDoc(docRef);
                
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    refResultArea.innerHTML = `<span style="color:var(--color-secondary)">Verified: ${sanitizeHTML(data['Partner Name'])}</span>`;
                    if(referredByHidden) referredByHidden.value = `${data['Partner Name']} (${refId})`;
                } else {
                    refResultArea.innerHTML = '<span style="color:var(--color-danger)">Invalid Referral ID.</span>';
                    if(referredByHidden) referredByHidden.value = '';
                }
            } catch (error) {
                refResultArea.innerHTML = '<span style="color:var(--color-danger)">Error checking ID.</span>';
            } finally {
                checkRefBtn.disabled = false;
                checkRefBtn.innerText = 'Verify';
            }
        });
    }

    // Form Submission Logic
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const msgArea = document.getElementById('contact-form-message-area');
        
        // --- NEW: VERIFY CAPTCHA START ---
        if (captchaInput) {
            const userAnswer = parseInt(captchaInput.value);
            
            // Check if input is empty or wrong
            if (isNaN(userAnswer) || userAnswer !== captchaSolution) {
                showMessage(msgArea, 'Security Check Failed. Please solve the math correctly.', 'error');
                
                // Trigger Shake Animation (Red Error)
                if(captchaBox) {
                    captchaBox.classList.add('captcha-error');
                    setTimeout(() => captchaBox.classList.remove('captcha-error'), 500);
                }
                return; // STOP FORM SUBMISSION HERE
            } else {
                // Success Visual (Green Border)
                if(captchaBox) captchaBox.classList.add('captcha-success');
            }
        }
        // --- NEW: VERIFY CAPTCHA END ---

        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.innerText = 'Sending...';

        try {
            const formData = {
                Name: document.getElementById('contact-name').value.trim(),
                Email: document.getElementById('contact-email').value.trim(),
                Phone: document.getElementById('contact-phone').value.trim(),
                Message: document.getElementById('contact-details').value.trim(),
                ReferredBy: referredByHidden ? referredByHidden.value : '',
                Status: "New",
                Timestamp: serverTimestamp()
            };

            if (formData.Name.length < 3) throw new Error("Name is too short.");
            if (formData.Phone.length < 10) throw new Error("Phone number is invalid.");

            await addDoc(collection(db, "leads"), formData);

            showMessage(msgArea, 'Message sent successfully! We will contact you soon.', 'success');
            form.reset();
            if(refResultArea) refResultArea.innerHTML = '';
            
            // Generate new captcha for security
            generateCaptcha(); 

        } catch (error) {
            showMessage(msgArea, `Failed to send: ${error.message}`, 'error');
            // Remove success green border if failed
            if(captchaBox) captchaBox.classList.remove('captcha-success');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = 'Send Details';
        }
    });
}

function initClientPortal() {
    const loginForm = document.getElementById('user-login-form');
    if (!loginForm) return;

    const messageArea = document.getElementById('client-login-message-area');
    const dataContainer = document.getElementById('user-data-container');
    const loginSection = document.getElementById('user-login-section');
    const userSubmitBtn = document.getElementById('user-submit-btn');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const emailInput = document.getElementById('client-email').value.trim();
        const passwordInput = document.getElementById('client-password').value.trim();
        
        if (!emailInput || !passwordInput) {
            showMessage(messageArea, 'Please fill in all fields.', 'error');
            return;
        }
        
        userSubmitBtn.disabled = true;
        userSubmitBtn.innerHTML = '<span>Verifying Credentials...</span>';

        try {
            const userCredential = await signInWithEmailAndPassword(auth, emailInput, passwordInput);
            const user = userCredential.user;
            
            const docRef = doc(db, "clients", user.uid);
            const docSnap = await getDoc(docRef);

            if (docSnap.exists()) {
                const clientData = docSnap.data();
                showMessage(messageArea, 'Login Successful! Fetching data...', 'success');
                
                setTimeout(() => {
                    displayClientDataWithAgreement(dataContainer, clientData);
                    loginSection.classList.add('hidden');
                    dataContainer.classList.remove('hidden');
                }, 1000);
            } else {
                showMessage(messageArea, 'Account exists but no data record found. Contact Admin.', 'error');
                await signOut(auth);
            }

        } catch (error) {
            let errorMsg = 'Invalid Email or Password.';
            switch (error.code) {
                case 'auth/user-not-found':
                    errorMsg = 'No user found with this email.';
                    break;
                case 'auth/wrong-password':
                    errorMsg = 'Incorrect password.';
                    break;
                case 'auth/too-many-requests':
                    errorMsg = 'Too many failed attempts. Try again later.';
                    break;
                case 'auth/network-request-failed':
                    errorMsg = 'Network error. Check your connection.';
                    break;
            }
            showMessage(messageArea, errorMsg, 'error');
        } finally {
            userSubmitBtn.disabled = false;
            userSubmitBtn.innerHTML = 'Login & Fetch Data';
        }
    });
}

function displayClientDataWithAgreement(container, data) {
    const clientName = data['Name'] || 'Client';
    const regId = data['REG. ID'] || 'N/A';
    
    let html = `
        <div class="data-profile" id="profile-to-download">
            <div class="profile-header">
                <div class="profile-avatar">${clientName.charAt(0).toUpperCase()}</div>
                <div class="profile-info">
                    <h2>${sanitizeHTML(clientName)}</h2>
                    <p>Registration ID: ${sanitizeHTML(regId)}</p>
                </div>
            </div>
            <div class="fields-grid">
    `;
            
    ALL_CLIENT_HEADERS.forEach(header => {
        if (data[header]) {
            html += `
                <div class="field-item">
                    <label>${header}</label>
                    <div class="value">${sanitizeHTML(data[header])}</div>
                </div>
            `;
        }
    });
    
    html += `
            </div>
        </div>
        <div id="agreement-wrapper" style="margin-top:40px;">
            <div class="animated-agreement" id="agreement-to-download">
                <h2>Client Service Agreement</h2>
                <div id="agreement-text-content"></div>
            </div>
            <div class="agreement-actions hidden">
                <button class="btn" id="download-form-btn">
                    <i class="fas fa-image"></i> Download Profile (PNG)
                </button>
                <button class="btn" id="download-agreement-btn">
                    <i class="fas fa-file-pdf"></i> Download Agreement (PDF)
                </button>
            </div>
        </div>
    `;

    container.innerHTML = html;
    
    const currentDate = new Date().toLocaleDateString();
    const agreementID = `PM-${Date.now().toString().slice(-6)}`;
    
    const agreementFullText = `AGREEMENT ID: ${agreementID}\nDATE: ${currentDate}\n\nThis agreement certifies that Prompt Minds has entered into a contract with ${clientName} (Reg ID: ${regId}).\n\nTERMS OF SERVICE:\n1. Scope: Full Website Design & Earning Setup.\n2. Payment: 50% Advance Received. Balance due upon achieving 500+ organic visitors.\n3. Ownership: Full intellectual property rights transfer to the client upon final payment.\n4. Confidentiality: Both parties agree to maintain strict data privacy.\n\nSigned,\nPrompt Minds Authorization Team\n& ${clientName}`;
    
    const textEl = document.getElementById('agreement-text-content');
    const actionBtns = document.querySelector('.agreement-actions');
    
    let i = 0;
    const typeSpeed = 5;
    
    function typeAgreement() {
        if (i < agreementFullText.length) {
            textEl.innerHTML = agreementFullText.substring(0, i + 1).replace(/\n/g, '<br>') + '<span class="cursor">|</span>';
            i++;
            setTimeout(typeAgreement, typeSpeed);
        } else {
            textEl.innerHTML = agreementFullText.replace(/\n/g, '<br>');
            actionBtns.classList.remove('hidden');
            setupDownloadListeners(regId);
        }
    }
    typeAgreement();
}

function setupDownloadListeners(filenameSuffix) {
    document.getElementById('download-form-btn').addEventListener('click', async () => {
        const element = document.getElementById('profile-to-download');
        if(!element) return;
        try {
            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
            const link = document.createElement('a');
            link.download = `PromptMinds_Profile_${filenameSuffix}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        } catch(e) {
            alert("Could not download image.");
        }
    });

    document.getElementById('download-agreement-btn').addEventListener('click', async () => {
        const element = document.getElementById('agreement-to-download');
        if(!element) return;
        try {
            const { jsPDF } = window.jspdf;
            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
            const imgData = canvas.toDataURL('image/jpeg', 0.95);
            const pdf = new jsPDF();
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const imgProps = pdf.getImageProperties(imgData);
            const ratio = imgProps.width / imgProps.height;
            const finalHeight = (pdfWidth - 20) / ratio;
            pdf.addImage(imgData, 'JPEG', 10, 10, pdfWidth - 20, finalHeight);
            pdf.save(`PromptMinds_Agreement_${filenameSuffix}.pdf`);
        } catch(e) {
            alert("Could not generate PDF. Ensure libraries are loaded.");
        }
    });
}

async function initTestimonialsPage() {
    const sliderEl = document.querySelector('.testimonial-slider');
    if (!sliderEl) return;

    let reviews = [];
    
    // 1. डेटाबेस से रिव्यू लाना
    try {
        const q = query(
            collection(db, "reviews"), 
            where("status", "==", "approved"), 
            orderBy("timestamp", "desc")
        );
        const snap = await getDocs(q);
        if (snap.empty) {
            reviews = [{
                name: "Prompt Minds", 
                location: "India", 
                rating: 5, 
                review: "Be the first to review us!"
            }];
        } else {
            reviews = snap.docs.map(d => d.data());
        }
    } catch (e) {
        reviews = [{
            name: "System", 
            location: "Offline", 
            rating: 5, 
            review: "Could not load reviews from server."
        }];
    }

    // 2. स्टार्स बनाना
    const renderStars = (rating) => {
        let starHtml = '';
        for(let i=0; i<5; i++) {
            if (i < rating) {
                starHtml += '<i class="fas fa-star"></i>';
            } else {
                starHtml += '<i class="far fa-star"></i>';
            }
        }
        return starHtml;
    };
    
    // 3. HTML सेट करना
    sliderEl.innerHTML = reviews.map(r => `
        <div class="testimonial-card">
            <div class="card-header">
                <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(r.name)}&background=1b98e0&color=fff" alt="${r.name}">
                <div>
                    <p class="name">${sanitizeHTML(r.name)}</p>
                    <p class="location">${sanitizeHTML(r.location)}</p>
                </div>
            </div>
            <div class="rating">${renderStars(r.rating)}</div>
            <p class="review-text">"${sanitizeHTML(r.review)}"</p>
        </div>
    `).join('');

    const cards = sliderEl.querySelectorAll('.testimonial-card');
    let currentIndex = 0;
    
    // 4. स्लाइडर क्लास अपडेट लॉजिक
    const updateSliderClass = () => {
        cards.forEach((card, index) => {
            card.className = 'testimonial-card';
            
            if (index === currentIndex) {
                card.classList.add('active');
            } else if (index === (currentIndex - 1 + cards.length) % cards.length) {
                card.classList.add('prev');
            } else if (index === (currentIndex + 1) % cards.length) {
                card.classList.add('next');
            }
        });
    };

    if(cards.length > 0) updateSliderClass();

    // 5. बटन फंक्शन्स
    const nextCard = () => {
        currentIndex = (currentIndex + 1) % cards.length; 
        updateSliderClass(); 
    };

    const prevCard = () => {
        currentIndex = (currentIndex - 1 + cards.length) % cards.length; 
        updateSliderClass(); 
    };

    // इवेंट लिसनर्स (Click)
    document.getElementById('next-testimonial')?.addEventListener('click', nextCard);
    document.getElementById('prev-testimonial')?.addEventListener('click', prevCard);

    // ==========================================
    // NEW: MOBILE TOUCH SWIPE SUPPORT (यहां जोड़ा गया है)
    // ==========================================
    let touchStartX = 0;
    let touchEndX = 0;
    const sliderContainer = document.querySelector('.testimonial-slider-container');

    if (sliderContainer) {
        sliderContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, {passive: true});

        sliderContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }, {passive: true});
    }

    function handleSwipe() {
        if (touchEndX < touchStartX - 50) nextCard(); // Left Swipe -> Next
        if (touchEndX > touchStartX + 50) prevCard(); // Right Swipe -> Prev
    }
    // ==========================================

    // 6. रिव्यू सबमिशन फॉर्म (Review Form Logic)
    const reviewForm = document.getElementById('review-form-page');
    if (reviewForm) {
        const starElements = reviewForm.querySelectorAll('.star-rating i');
        const ratingInput = document.getElementById('review-rating-page');
        const msgArea = document.getElementById('review-message-area');
        
        starElements.forEach(star => {
            star.addEventListener('click', () => {
                const value = star.dataset.value;
                ratingInput.value = value;
                starElements.forEach((s, index) => {
                    if (index < value) {
                        s.classList.add('selected');
                    } else {
                        s.classList.remove('selected');
                    }
                });
            });
        });

        reviewForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = reviewForm.querySelector('button');
            submitBtn.disabled = true; 
            submitBtn.innerText = 'Submitting...';
            try {
                const reviewData = {
                    name: document.getElementById('review-name-page').value.trim(),
                    location: document.getElementById('review-location-page').value.trim(),
                    email: document.getElementById('review-email-page').value.trim(),
                    rating: parseInt(ratingInput.value) || 5,
                    review: document.getElementById('review-text-page').value.trim(),
                    status: "pending",
                    timestamp: serverTimestamp()
                };
                await addDoc(collection(db, "reviews"), reviewData);
                showMessage(msgArea, 'Thank you! Review submitted for approval.', 'success');
                reviewForm.reset();
                starElements.forEach(s => s.classList.remove('selected'));
            } catch(err) {
                showMessage(msgArea, 'Error submitting review.', 'error');
            } finally {
                submitBtn.disabled = false; 
                submitBtn.innerText = 'Submit Review';
            }
        });
    }
}

function initStatsPage() {
    const createSVGElement = (tag, attr) => {
        const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const k in attr) {
            el.setAttribute(k, attr[k]);
        }
        return el;
    };

    const renderBarChart = (containerId) => {
        const svg = document.getElementById(containerId);
        if(!svg) return;
        svg.innerHTML = '';
        const data = [{label: 'Q1', value: 25}, {label: 'Q2', value: 40}, {label: 'Q3', value: 32}, {label: 'Q4', value: 53}];
        const width = 300;
        const height = 200;
        const padding = 30;
        const barWidth = 40;
        const spacing = 20;
        const maxValue = 60;
        
        data.forEach((d, i) => {
            const barHeight = (d.value / maxValue) * (height - (padding * 2));
            const x = padding + (i * (barWidth + spacing));
            const y = height - padding;
            
            const rect = createSVGElement('rect', {
                x: x, y: y, width: barWidth, height: 0, fill: 'var(--color-primary)', rx: 3, class: 'anim-blur-in'
            });
            svg.appendChild(rect);
            const text = createSVGElement('text', {
                x: x + (barWidth / 2), y: height - padding + 15, 'text-anchor': 'middle', fill: 'var(--color-text-muted)', 'font-size': 12
            });
            text.textContent = d.label;
            svg.appendChild(text);
            setTimeout(() => { 
                rect.setAttribute('y', height - padding - barHeight); 
                rect.setAttribute('height', barHeight); 
            }, 100 + (i * 100));
        });
    };

    const renderRadarChart = (containerId) => {
        const svg = document.getElementById(containerId);
        if(!svg) return;
        svg.innerHTML = '';
        const dataValues = [0.9, 0.8, 0.7, 0.6, 0.9, 0.5];
        const labels = ["HTML", "JS", "React", "Node", "DB", "AI"];
        const centerX = 100;
        const centerY = 100;
        const radius = 80;
        const sides = 6;
        
        for(let level = 1; level <= 4; level++) {
            let points = "";
            const currentRadius = radius * (level / 4);
            for(let i = 0; i < sides; i++) {
                const angle = (Math.PI * 2 / sides) * i - (Math.PI / 2);
                const x = centerX + currentRadius * Math.cos(angle);
                const y = centerY + currentRadius * Math.sin(angle);
                points += `${x},${y} `;
            }
            svg.appendChild(createSVGElement('polygon', {
                points: points, fill: 'none', stroke: 'var(--border-color)', 'stroke-width': 0.5
            }));
        }
        
        let dataPoints = "";
        dataValues.forEach((val, i) => {
            const angle = (Math.PI * 2 / sides) * i - (Math.PI / 2);
            const x = centerX + (radius * val) * Math.cos(angle);
            const y = centerY + (radius * val) * Math.sin(angle);
            dataPoints += `${x},${y} `;
        });
        const shape = createSVGElement('polygon', {
            points: dataPoints, fill: 'rgba(0, 210, 255, 0.3)', stroke: 'var(--color-primary)', 'stroke-width': 2
        });
        svg.appendChild(shape);
        
        labels.forEach((label, i) => {
            const angle = (Math.PI * 2 / sides) * i - (Math.PI / 2);
            const x = centerX + (radius + 15) * Math.cos(angle);
            const y = centerY + (radius + 15) * Math.sin(angle);
            const text = createSVGElement('text', {
                x: x, y: y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: 'var(--color-text-muted)', 'font-size': 10
            });
            text.textContent = label;
            svg.appendChild(text);
        });
    };

    const renderLineChart = (containerId) => {
        const svg = document.getElementById(containerId);
        if(!svg) return;
        svg.innerHTML = '';
        const points = [{x: 0, y: 50}, {x: 100, y: 80}, {x: 200, y: 120}, {x: 300, y: 250}];
        let pathD = "M" + points.map(p => `${p.x},${300 - p.y}`).join(" L");
        const path = createSVGElement('path', {
            d: pathD, fill: 'none', stroke: 'var(--color-secondary)', 'stroke-width': 3, 'stroke-dasharray': 1000, 'stroke-dashoffset': 1000
        });
        svg.appendChild(path);
        setTimeout(() => { 
            path.style.transition = "stroke-dashoffset 2s ease";
            path.style.strokeDashoffset = 0; 
        }, 100);
        points.forEach(p => {
            const circle = createSVGElement('circle', {
                cx: p.x, cy: 300 - p.y, r: 4, fill: '#fff'
            });
            svg.appendChild(circle);
        });
    };

    const animateNumbers = (el) => {
        const target = parseInt(el.dataset.target);
        if (isNaN(target)) return;
        let count = 0;
        const increment = Math.ceil(target / 50);
        const interval = setInterval(() => {
            count += increment;
            if(count >= target) { 
                count = target; 
                clearInterval(interval); 
            }
            const isPercent = el.classList.contains('percent');
            el.textContent = count + (isPercent ? '%' : '');
        }, 30);
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if(entry.isIntersecting) {
                const card = entry.target;
                if(card.querySelector('#projects-bar-chart')) renderBarChart('projects-bar-chart');
                if(card.querySelector('#tech-radar-chart')) renderRadarChart('tech-radar-chart');
                if(card.querySelector('#growth-line-chart')) renderLineChart('growth-line-chart');
                card.querySelectorAll('.h-bar-fill').forEach(b => {
                    b.style.width = b.dataset.percent + '%';
                });
                card.querySelectorAll('.kpi-container').forEach(animateNumbers);
                observer.unobserve(card);
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.stat-card').forEach(c => observer.observe(c));
}

function initChatbot() {
    const toggle = document.getElementById('chatbot-toggle');
    const container = document.getElementById('chatbot-container');
    const form = document.getElementById('chatbot-input-form');
    const input = document.getElementById('chatbot-input');
    const msgs = document.getElementById('chatbot-messages');

    if (!toggle || !container) return;

    toggle.addEventListener('click', () => {
        container.classList.toggle('visible');
        if (container.classList.contains('visible')) {
            input.focus();
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;

        addMessage(text, 'user');
        input.value = '';
        showTypingIndicator();
        
        const response = getOfflineBotResponse(text);
        
        setTimeout(() => {
            removeTypingIndicator();
            addMessage(response, 'bot');
            speakBotResponse(response);
        }, 800 + Math.random() * 500);
    });

    function addMessage(text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${type}`;
        msgDiv.innerHTML = text;
        msgs.appendChild(msgDiv);
        msgs.scrollTop = msgs.scrollHeight;
    }

    function showTypingIndicator() {
        const div = document.createElement('div');
        div.className = 'chat-message bot typing';
        div.innerHTML = '<span>.</span><span>.</span><span>.</span>';
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
    }

    function removeTypingIndicator() {
        const typingEl = msgs.querySelector('.typing');
        if(typingEl) typingEl.remove();
    }

    function speakBotResponse(text) {
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel();
            
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = text;
            const cleanText = tempDiv.textContent || tempDiv.innerText || "";

            const u = new SpeechSynthesisUtterance(cleanText);
            if(selectedVoice) u.voice = selectedVoice;
            u.lang = 'hi-IN';
            u.rate = 0.9;
            speechSynthesis.speak(u);
        }
    }
}

function getOfflineBotResponse(userInput) {
    const cleanInput = userInput.toLowerCase().trim();

    const knowledgeBase = {
        "hello|hi|hey|namaste|salaam|start|greetings": 
            "Namaste! Main Prompt Minds ki AI Assistant 'Mindy' hoon. Main aapki website, earning strategy, ya pricing ke baare mein madad kar sakti hoon. Batayein, kya janna chahenge?",
        
        "kaise ho|kya haal|how are you|kya chal raha hai": 
            "Main ek AI hoon, hamesha active aur aapki madad ke liye taiyar! Aap batayein, business kaisa chal raha hai?",
        
        "tumhara naam|what is your name|who are you|kon ho": 
            "Mera naam Mindy hai. Main Prompt Minds ki taraf se aapke sawalon ka jawab dene ke liye yahan hoon.",
        
        "thank you|dhanyavad|shukriya|thanks": 
            "Aapka swagat hai! Agar aur koi sawaal ho to zaroor poochein. Hum aapki success ke liye yahan hain.",
        
        "bye|alvida|phir milenge|goodbye": 
            "Aapse baat karke accha laga! Prompt Minds par visit karne ke liye dhanyavad. Have a great day!",

        "prompt minds kya hai|what is prompt minds|company info": 
            "Prompt Minds ek professional web design aur AI solutions company hai. Hum businesses aur individuals ke liye high-quality websites banate hain jo sirf dikhti acchi nahi, balki earning bhi karti hain.",
        
        "founder|owner|ceo|malik|kisne banaya": 
            "Prompt Minds ke founder aur developer **Mr. Abhinav Kumar** hain. Woh khud clients se direct baat karke projects handle karte hain taaki quality maintain rahe.",
        
        "team|engineers|staff": 
            "Hamari team mein India ke top engineering colleges ke graduates aur creative designers hain jo world-class technology par kaam karte hain.",

        "kya karte ho|services|kya banate ho|products": 
            "Hum ek **All-in-One Earning Package** offer karte hain jisme shamil hai: <br>1. Premium Website Design<br>2. Free .com Domain<br>3. Google AdSense Approval Support<br>4. Full SEO Setup<br>5. Professional Logo & Graphics.",
        
        "website design|design|quality": 
            "Hum purane style ki boring websites nahi banate. Hamari websites highly animated, modern, aur mobile-responsive hoti hain jo kisi international brand jaisi dikhti hain.",
        
        "seo|ranking|search engine": 
            "SEO (Search Engine Optimization) hamara strong point hai. Hum On-Page, Off-Page, aur Technical SEO karte hain taaki aapki site Google par top rank kare.",
        
        "domain|hosting|server": 
            "Aapko alag se domain ya hosting khareedne ki zaroorat nahi hai. Hum aapko ek professional **.com domain** dete hain aur Google ki secure hosting (Blogger platform) use karte hain jo kabhi down nahi hoti.",
        
        "earning|adsense|money|paisa kaise": 
            "Hum aapki website ko monetize karne mein help karte hain. Hum Google AdSense ki policies ke hisaab se content aur design optimize karte hain taaki approval jaldi mile aur earning shuru ho.",
        
        "guarantee|traffic|visitors": 
            "Haan, hum guarantee dete hain! Hum aapki website par **500+ organic visitors** laane ki zimmedari lete hain. Jab tak ye target pura nahi hota, hum aapse final payment nahi lete.",
        
        "blog|blogger|wordpress": 
            "Hum mainly Google ke Blogger platform ka use karte hain kyunki ye secure, fast aur free hosting deta hai. Lekin agar client ki requirement ho to hum custom stack bhi use karte hain.",

        "price|cost|rate|kitna paisa|charge|fees": 
            "Har project unique hota hai, isliye fixed price batana mushkil hai. Sahi price janne ke liye, please **Contact Form** bharein. Founder aapse baat karke best deal denge.",
        
        "payment terms|kab dena hai|advance": 
            "Hamara payment structure bahut client-friendly hai:<br>1. **50% Advance** project shuru karne ke liye.<br>2. **50% Final Payment** tab jab aapki site par 500 visitors aa jayein.",
        
        "refund|wapas|money back": 
            "Agar project start hone ke baad aap cancel karte hain, to advance non-refundable hota hai kyunki woh domain registration mein kharch ho jaata hai. Lekin agar hum deliver nahi kar paaye, to pura refund milega.",

        "time|duration|kitne din|timeline": 
            "Agar aap content time par dete hain, to hum **7 working days** ke andar puri website launch kar dete hain.",
        
        "process|kaise shuru kare|start": 
            "Shuru karna aasaan hai:<br>1. Contact Page par jaakar form bharein.<br>2. Hamari team aapse contact karegi.<br>3. Deal final hone par project shuru hoga.",
        
        "content|kya dena hoga|requirements": 
            "Aapko bas apne business ki details, text, aur images deni hongi. Agar aapke paas content nahi hai, to hum AI tools ka use karke content create karne mein bhi madad kar sakte hain.",

        "ownership|malik kon hoga": 
            "Full payment hone ke baad, website, domain, aur content ke **100% legal rights** aapke honge. Hum koi hidden control nahi rakhte.",
        
        "contact|phone|email|baat karni hai": 
            "Aap humse **Contact Us** page ke through jud sakte hain. Ya phir direct email karein: business.newviral@gmail.com",
            
        "location|kahan se ho|address": 
            "Hum digital operate karte hain aur pure India mein clients ko serve karte hain. Hamara base India mein hi hai."
    };

    // 1. Language Switcher Logic (इसे replace करें या जोड़ें)
const updateLanguage = (lang) => {
    // English Elements
    document.querySelectorAll('.lang-en').forEach(el => {
        el.style.display = lang === 'en' ? '' : 'none'; 
    });

    // Hindi Elements
    document.querySelectorAll('.lang-hi').forEach(el => {
        el.style.display = lang === 'hi' ? '' : 'none';
    });

    // Buttons Active State
    document.querySelectorAll('.lang-btn').forEach(b => {
        if(b.dataset.lang === lang) b.classList.add('active');
        else b.classList.remove('active');
    });

    localStorage.setItem('language', lang);
};

    let bestMatchKey = null;
    let highestScore = 0;

    for (const key in knowledgeBase) {
        const keywords = key.split('|');
        let currentScore = 0;
        
        keywords.forEach(word => {
            if (cleanInput.includes(word)) {
                if (cleanInput === word) {
                    currentScore += 10;
                } else {
                    currentScore += 1;
                }
            }
        });
        
        if (currentScore > highestScore) {
            highestScore = currentScore;
            bestMatchKey = key;
        }
    }

    if (bestMatchKey && highestScore > 0) {
        return knowledgeBase[bestMatchKey];
    }
    
    return "Iske baare mein mujhe theek se jaankari nahi hai. Behtar hoga aap contact form fill kar dein, hamare founder aapse direct call par baat karke saari details de denge. Dhanyavaad!";
    
}
