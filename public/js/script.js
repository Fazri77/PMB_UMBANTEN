const chatWidget = document.getElementById('chatWidget');
const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const chatToggleButton = document.getElementById('chatToggleButton');
const chatSuggestions = document.getElementById('chatSuggestions');

function setChatOpen(isOpen) {
    chatWidget.classList.toggle('open', isOpen);
    chatWidget.setAttribute('aria-hidden', String(!isOpen));
    chatToggleButton.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('chat-open', isOpen);

    if (isOpen) userInput.focus();
}

function toggleChat() {
    setChatOpen(!chatWidget.classList.contains('open'));
}

chatToggleButton.addEventListener('click', toggleChat);
document.getElementById('closeChatButton').addEventListener('click', () => {
    setChatOpen(false);
    chatToggleButton.focus();
});
sendButton.addEventListener('click', sendMessage);
document.getElementById('footerChatButton').addEventListener('click', toggleChat);

chatSuggestions.querySelectorAll('.chat-suggestion').forEach(button => {
    button.addEventListener('click', () => {
        userInput.value = button.dataset.question;
        sendMessage();
    });
});

if (new URLSearchParams(window.location.search).get('chat') === '1') {
    setChatOpen(true);
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && chatWidget.classList.contains('open')) {
        setChatOpen(false);
        chatToggleButton.focus();
    }
});

function appendMessage(text, isUser) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', isUser ? 'user-message' : 'bot-message');
    msgDiv.textContent = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (!message || sendButton.disabled) return;

    chatSuggestions.remove();
    appendMessage(message, true);
    userInput.value = '';
    sendButton.disabled = true;

    const pendingMessage = document.createElement('div');
    pendingMessage.classList.add('message', 'bot-message', 'typing-message');
    pendingMessage.setAttribute('role', 'status');
    pendingMessage.textContent = 'Asisten sedang menyiapkan jawaban...';
    chatBox.appendChild(pendingMessage);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const data = await response.json();
        pendingMessage.remove();
        appendMessage(
            data.reply || 'Maaf, saya belum dapat menyiapkan jawaban. Silakan coba lagi.',
            false
        );
    } catch (error) {
        console.error('Chat request failed:', error);
        pendingMessage.remove();
        appendMessage('Maaf, terjadi gangguan saat menghubungi Asisten PMB. Silakan coba lagi.', false);
    } finally {
        sendButton.disabled = false;
        userInput.focus();
    }
}

userInput.addEventListener('keypress', event => {
    if (event.key === 'Enter') sendMessage();
});

const slides = Array.from(document.querySelectorAll('.hero-slide'));
const indicators = Array.from(document.querySelectorAll('.hero-indicator'));
const hero = document.querySelector('.hero');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const slideInterval = 5000;
let activeSlide = 0;
let slideTimer;
let slideLeaveTimer;

function showSlide(index, direction = 1) {
    if (slides.length === 0) return;

    const nextSlideIndex = (index + slides.length) % slides.length;
    if (nextSlideIndex === activeSlide) return;

    const currentSlide = slides[activeSlide];
    const nextSlide = slides[nextSlideIndex];
    const dir = direction >= 0 ? 1 : -1;

    clearTimeout(slideLeaveTimer);
    slides.forEach(slide => {
        slide.classList.remove('is-leaving', 'no-transition');
        if (slide !== currentSlide && slide !== nextSlide) {
            slide.style.transform = '';
        }
    });

    if (!prefersReducedMotion.matches) {
        nextSlide.classList.add('no-transition');
        nextSlide.style.transform = `translateX(${dir * 28}px)`;
        void nextSlide.offsetWidth;
        nextSlide.classList.remove('no-transition');

        currentSlide.classList.add('is-leaving');
        currentSlide.style.transform = `translateX(${dir * -28}px)`;
    }

    currentSlide.classList.remove('is-active');
    currentSlide.setAttribute('aria-hidden', 'true');
    indicators[activeSlide].classList.remove('is-active');
    indicators[activeSlide].setAttribute('aria-current', 'false');

    nextSlide.classList.add('is-active');
    nextSlide.style.transform = '';
    nextSlide.setAttribute('aria-hidden', 'false');
    indicators[nextSlideIndex].classList.add('is-active');
    indicators[nextSlideIndex].setAttribute('aria-current', 'true');

    activeSlide = nextSlideIndex;

    slideLeaveTimer = setTimeout(() => {
        currentSlide.classList.remove('is-leaving');
        currentSlide.style.transform = '';
    }, 740);
}

function stopSlideShow() {
    clearInterval(slideTimer);
    slideTimer = null;
}

function startSlideShow() {
    stopSlideShow();
    if (
        slides.length < 2 ||
        prefersReducedMotion.matches ||
        document.hidden ||
        hero.matches(':hover') ||
        hero.contains(document.activeElement)
    ) {
        return;
    }

    slideTimer = setInterval(() => showSlide(activeSlide + 1, 1), slideInterval);
}

document.querySelector('.hero-prev').addEventListener('click', () => {
    showSlide(activeSlide - 1, -1);
    startSlideShow();
});

document.querySelector('.hero-next').addEventListener('click', () => {
    showSlide(activeSlide + 1, 1);
    startSlideShow();
});

indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => {
        showSlide(index, index > activeSlide ? 1 : -1);
        startSlideShow();
    });
});

hero.addEventListener('mouseenter', stopSlideShow);
hero.addEventListener('mouseleave', startSlideShow);
hero.addEventListener('focusin', stopSlideShow);
hero.addEventListener('focusout', event => {
    if (!hero.contains(event.relatedTarget)) startSlideShow();
});
document.addEventListener('visibilitychange', startSlideShow);
startSlideShow();
