(function () {
  const DISCLAIMER =
    '⚠️ Medical Disclaimer: I provide general health information and navigation guidance only. I do NOT provide medical diagnoses or replace a qualified doctor. In an emergency, call 112 or 108 immediately.';

  const DISCLAIMER_TE =
    '⚠️ గమనిక: నేను సాధారణ ఆరోగ్య సమాచారం మరియు మార్గదర్శకత్వం మాత్రమే అందిస్తాను. ఇది వైద్య నిర్ధారణ లేదా డాక్టర్ సలహాకు ప్రత్యామ్నాయం కాదు. అత్యవసర పరిస్థితిలో వెంటనే 112 లేదా 108 కు కాల్ చేయండి.';

  function getAiResponse(query) {
    const q = String(query || '').toLowerCase();
    const isTelugu = /[\u0C00-\u0C7F]/.test(q) || window.RHC_I18N.lang === 'te';

    // Emergency detection first
    if (/chest pain|unconscious|snake|bleed|stroke|breath|emergency|అత్యవసర|పాము|రక్తం|ఛాతీ/.test(q)) {
      return isTelugu
        ? `🚨 అత్యవసర సహాయం: దయచేసి ఆలస్యం చేయకుండా వెంటనే **112** లేదా **108** అంబులెన్స్‌కు కాల్ చేయండి.\n\n• సమీప 24x7 అత్యవసర ఆసుపత్రిని చూడటానికి "Emergency" విభాగానికి వెళ్లండి.\n\n${DISCLAIMER_TE}`
        : `🚨 Urgent Guidance: If someone has chest pain, severe bleeding, snakebite, or breathing difficulty, please call **112** or **108** immediately.\n\n• Open our **Emergency** page to view nearby 24x7 emergency hospitals.\n\n${DISCLAIMER}`;
    }

    if (/fever|cough|cold|dengue|malaria|జ్వరం|దగ్గు|జలుబు|డెంగ్యూ/.test(q)) {
      return isTelugu
        ? `🤒 సాధారణ జ్వరం సూచనలు:\n• తగినంత విశ్రాంతి తీసుకోండి మరియు గోరువెచ్చని నీరు, ORS లేదా కొబ్బరి నీళ్లు తాగండి.\n• 24 గంటలకు పైగా జ్వరం ఉన్నా, తీవ్రమైన తలనొప్పి లేదా వాంతులు ఉన్నా సమీప PHC లేదా General Medicine డాక్టర్‌ను కలవండి.\n• మా "Book" పేజీ ద్వారా డాక్టర్ అపాయింట్‌మెంట్ తీసుకోవచ్చు.\n\n${DISCLAIMER_TE}`
        : `🤒 General Fever & Seasonal Illness Guidance:\n• Stay hydrated with clean boiled water, ORS, or coconut water and get plenty of rest.\n• If fever persists beyond 24 hours, or is accompanied by chills, rash, or severe weakness, consult a **General Medicine** doctor at your nearest PHC.\n• You can book a slot directly on the **Doctors / Book** page.\n\n${DISCLAIMER}`;
    }

    if (/water|diarrhea|cholera|ors|నీరు|విరేచనాలు|త్రాగునీరు/.test(q)) {
      return isTelugu
        ? `💧 శుభ్రమైన త్రాగునీరు & ORS జాగ్రత్తలు:\n• నీటిని 1-2 నిమిషాలు మరిగించి చల్లార్చిన తర్వాత మూత ఉన్న పాత్రలో ఉంచి తాగండి.\n• విరేచనాలు అయితే 1 లీటరు శుభ్రమైన నీటిలో 1 ORS ప్యాకెట్ కలిపి తరచుగా తాగండి.\n• మరింత సమాచారం కోసం "ఆరోగ్య అవగాహన" పేజీని చూడండి.\n\n${DISCLAIMER_TE}`
        : `💧 Safe Drinking Water & Dehydration Care:\n• Boil drinking water for 1–2 minutes and store in a covered clean container.\n• For loose motions or weakness, mix 1 ORS packet in 1 litre of safe water and sip frequently.\n• Visit a PHC immediately if dehydration signs appear in children or elders.\n\n${DISCLAIMER}`;
    }

    if (/ayushman|pmjay|scheme|aarogyasri|పథక|ఆరోగ్యశ్రీ|ఆయుష్మాన్/.test(q)) {
      return isTelugu
        ? `🏛️ ప్రభుత్వ ఆరోగ్య పథకాలు:\n• **ఆయుష్మాన్ భారత్ (PM-JAY)**: అర్హులైన కుటుంబాలకు సంవత్సరానికి ₹5 లక్షల వరకు ఉచిత ఆసుపత్రి చికిత్స.\n• **రాజీవ్ / వైఎస్ఆర్ ఆరోగ్యశ్రీ**: తెల్ల రేషన్ కార్డు ఉన్న కుటుంబాలకు నగదు రహిత శస్త్రచికిత్సలు.\n• పూర్తి వివరాల కోసం "ప్రభుత్వ పథకాలు" పేజీని చూడండి.\n\n${DISCLAIMER_TE}`
        : `🏛️ Government Healthcare Schemes:\n• **Ayushman Bharat PM-JAY**: Up to ₹5 Lakh/year cashless hospital coverage for eligible families.\n• **Rajiv / Dr. YSR Aarogyasri**: State cashless tertiary care for White Ration Card holders.\n• **PMMVY & JSY**: Financial & institutional maternity support for pregnant women.\n• Open the **Schemes** page for eligibility & official links.`;
    }

    if (/pregnan|maternal|child|vaccin|గర్భిణి|టీకా|శిశు/.test(q)) {
      return isTelugu
        ? `🤱 మాతా & శిశు సంరక్షణ:\n• సమీప PHC లేదా అంగన్‌వాడీలో క్రమం తప్పకుండా గర్భిణి పరీక్షలు మరియు ఐరన్ మాత్రలు తీసుకోండి.\n• శిశువులకు ఉచిత టీకాల కోసం మీ గ్రామ ASHA/ANM వర్కర్‌ను సంప్రదించండి.\n\n${DISCLAIMER_TE}`
        : `🤱 Maternal & Child Care Information:\n• Complete at least 4 antenatal checkups at your PHC or Gynecology clinic.\n• Take prescribed Iron & Folic Acid tablets and keep your child's MCP immunization card updated.\n• Check our **Health Camps** page for upcoming maternal & vaccination drives.\n\n${DISCLAIMER}`;
    }

    if (/medicine|pharmacy|jan aushadhi|మందుల/.test(q)) {
      return isTelugu
        ? `💊 మందులు & జన ఔషధి కేంద్రాలు:\n• తక్కువ ధరకు నాణ్యమైన జెనరిక్ మందుల కోసం సమీప జన ఔషధి కేంద్రాన్ని "Services → Medicine & Pharmacies" లో చూడండి.\n\n${DISCLAIMER_TE}`
        : `💊 Medicines & Pharmacies:\n• Visit **Services → Medicine & Pharmacies** to find nearby Jan Aushadhi Kendras (affordable generic medicines) and 24x7 rural medical stores.`;
    }

    return isTelugu
      ? `🙏 నమస్కారం! నేను గ్రామీణ ఆరోగ్య సహాయకుడిని.\nమీరు జ్వరం, త్రాగునీరు, టీకాలు, గర్భిణీ సంరక్షణ, జన ఔషధి మందులు లేదా ఆయుష్మాన్ భారత్ పథకాల గురించి సాధారణ సమాచారం అడగవచ్చు.\n\n${DISCLAIMER_TE}`
      : `👋 Hello! I am the Rural Health AI Assistant.\nYou can ask me general questions about:\n• Fever, clean water, hygiene & vaccination awareness\n• Booking a PHC or specialist doctor\n• Ayushman Bharat PM-JAY & state schemes\n• Nearby pharmacies & health camps\n\n${DISCLAIMER}`;
  }

  function speakText(text, lang) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text.replace(/[*•#]/g, ''));
      utter.lang = lang === 'te' ? 'te-IN' : 'en-IN';
      utter.rate = 0.96;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech synthesis errors
    }
  }

  function routeFromVoiceCommand(text, onNavigate) {
    const t = String(text || '').toLowerCase();
    const map = [
      { route: 'emergency', keys: ['emergency', '112', '108', 'ambulance', 'అత్యవసర', 'అంబులెన్స్'] },
      { route: 'hospitals', keys: ['hospital', 'phc', 'clinic', 'ఆసుపత్రి', 'ఆసుపత్రులు', 'ఆస్పత్రి'] },
      { route: 'doctors', keys: ['doctor', 'specialist', 'డాక్టర్', 'డాక్టర్లు', 'వైద్యుడు'] },
      { route: 'booking', keys: ['book', 'appointment', 'బుక్', 'బుకింగ్', 'అపాయింట్మెంట్'] },
      { route: 'awareness', keys: ['awareness', 'article', 'hygiene', 'ఆరోగ్య', 'అవగాహన'] },
      { route: 'schemes', keys: ['scheme', 'pmjay', 'ayushman', 'పథక', 'పథకాలు', 'ఆరోగ్యశ్రీ'] },
      { route: 'pharmacies', keys: ['pharmacy', 'medicine', 'మందు', 'మందులు'] },
      { route: 'camps', keys: ['camp', 'శిబిరం', 'శిబిరాలు'] },
      { route: 'home', keys: ['home', 'హోమ్', 'మొదటి'] }
    ];
    for (const entry of map) {
      if (entry.keys.some((k) => t.includes(k))) {
        onNavigate(entry.route);
        return entry.route;
      }
    }
    return null;
  }

  function initAssistantAndVoice(onNavigate) {
    const toggleBtn = document.getElementById('ai-toggle-btn');
    const panel = document.getElementById('ai-panel');
    const closeBtn = document.getElementById('ai-close-btn');
    const messagesEl = document.getElementById('ai-messages');
    const form = document.getElementById('ai-form');
    const input = document.getElementById('ai-input');

    function appendMsg(role, text) {
      const div = document.createElement('div');
      div.className = `ai-msg ${role}`;
      div.textContent = text;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    if (messagesEl && messagesEl.children.length === 0) {
      appendMsg(
        'bot',
        'Hello! Ask me for general rural health guidance, preventive care, or Government scheme details in English or Telugu.'
      );
    }

    function sendQuery(q) {
      if (!q.trim()) return;
      appendMsg('user', q);
      const reply = getAiResponse(q);
      setTimeout(() => appendMsg('bot', reply), 180);
    }

    toggleBtn?.addEventListener('click', () => {
      panel.classList.toggle('hidden');
      if (!panel.classList.contains('hidden')) input?.focus();
    });
    closeBtn?.addEventListener('click', () => panel.classList.add('hidden'));

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      input.value = '';
      sendQuery(val);
    });

    document.querySelectorAll('[data-ai-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        panel.classList.remove('hidden');
        sendQuery(btn.getAttribute('data-ai-q'));
      });
    });

    // Telugu Voice Navigation
    const voiceBtn = document.getElementById('btn-voice-nav');
    const voiceBar = document.getElementById('voice-bar');
    const voiceClose = document.getElementById('btn-voice-close');
    const voiceListen = document.getElementById('btn-voice-listen');
    const transcriptEl = document.getElementById('voice-transcript');

    voiceBtn?.addEventListener('click', () => {
      voiceBar.classList.toggle('hidden');
    });
    voiceClose?.addEventListener('click', () => voiceBar.classList.add('hidden'));

    document.querySelectorAll('[data-voice-cmd]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const route = chip.getAttribute('data-voice-cmd');
        onNavigate(route);
        if (transcriptEl) {
          transcriptEl.textContent = `Navigated to: ${route.toUpperCase()}`;
        }
        const msg =
          window.RHC_I18N.lang === 'te' ? `${route} విభాగం తెరవబడింది` : `Opening ${route} section`;
        speakText(msg, window.RHC_I18N.lang);
      });
    });

    voiceListen?.addEventListener('click', () => {
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRec) {
        if (transcriptEl) {
          transcriptEl.textContent =
            'Live microphone speech recognition is unavailable in this browser. Tap any Telugu/English voice chip on the right!';
        }
        return;
      }
      const rec = new SpeechRec();
      rec.lang = window.RHC_I18N.lang === 'te' ? 'te-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      voiceListen.textContent = 'Listening...';
      rec.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        if (transcriptEl) transcriptEl.textContent = `Heard: "${spoken}"`;
        const matched = routeFromVoiceCommand(spoken, onNavigate);
        if (matched) {
          speakText(
            window.RHC_I18N.lang === 'te' ? `${matched} పేజీకి వెళ్తున్నాము` : `Navigating to ${matched}`,
            window.RHC_I18N.lang
          );
        } else if (transcriptEl) {
          transcriptEl.textContent = `Heard "${spoken}". Try saying "Hospitals", "Doctors", "Emergency", or tap a quick chip.`;
        }
      };
      rec.onerror = () => {
        if (transcriptEl) {
          transcriptEl.textContent =
            'Microphone permission denied or unavailable. Use the quick Telugu/English voice chips instead!';
        }
      };
      rec.onend = () => {
        voiceListen.textContent = '🎙️ Speak Now';
      };
      rec.start();
    });
  }

  window.RHC_ASSISTANT = {
    initAssistantAndVoice,
    speakText
  };
})();
