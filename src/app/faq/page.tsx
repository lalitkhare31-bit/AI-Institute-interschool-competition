'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export default function FAQPage() {
  const { t, language } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const fullFaqs = [
    {
      q: 'Who is eligible to participate in the competition?',
      q_mr: 'या स्पर्धेत कोण सहभागी होऊ शकते?',
      q_hi: 'इस प्रतियोगिता में कौन भाग ले सकता है?',
      a: 'Any regular student enrolled in Standards 8, 9, or 10 in any recognized government, aided, or private school in Satana, Baglan, or Nashik district can participate. Guardian consent is required.',
      a_mr: 'सटाणा, बागलाण किंवा नाशिक जिल्ह्यातील कोणत्याही मान्यताप्राप्त शासकीय, अनुदानित अथवा खाजगी शाळेत इयत्ता ८ वी, ९ वी किंवा १० वी मध्ये शिकणारा नियमित विद्यार्थी पालकांच्या संमतीने सहभागी होऊ शकतो.',
      a_hi: 'सटाणा, बागलाण या नासिक जिले के किसी भी मान्यता प्राप्त सरकारी, सहायता प्राप्त या निजी विद्यालय में कक्षा 8वीं, 9वीं या 10वीं का कोई भी नियमित विद्यार्थी भाग ले सकता है।',
    },
    {
      q: 'Is there any registration fee for students or schools?',
      q_mr: 'विद्यार्थी किंवा शाळांसाठी काही नोंदणी शुल्क आहे का?',
      q_hi: 'क्या छात्रों या विद्यालयों के लिए कोई पंजीकरण शुल्क है?',
      a: 'No. Participation is 100% free of charge. AI Institute Satana organizes this as a community educational initiative to foster AI literacy in rural and semi-urban Maharashtra.',
      a_mr: 'नाही. सहभाग पूर्णपणे विनामूल्य आहे. ग्रामीण व निमशहरी महाराष्ट्रात AI साक्षरता वाढवण्यासाठी एआय इन्स्टिट्यूट सटाणाद्वारे हा सामाजिक शैक्षणिक उपक्रम राबवला जात आहे.',
      a_hi: 'नहीं। भागीदारी पूर्णतः निःशुल्क है। ग्रामीण एवं अर्ध-शहरी महाराष्ट्र में AI साक्षरता को बढ़ावा देने के लिए एआई इंस्टीट्यूट सटाणा द्वारा यह शैक्षिक पहल की जा रही है।',
    },
    {
      q: 'Can students without an email address register?',
      q_mr: 'ईमेल पत्ता नसलेले विद्यार्थी नोंदणी करू शकतात का?',
      q_hi: 'क्या बिना ईमेल वाले विद्यार्थी पंजीकरण कर सकते हैं?',
      a: 'Yes! Students can register through their school coordinator or using parent/guardian phone number verification. An email address is completely optional.',
      a_mr: 'होय! विद्यार्थी त्यांच्या शाळा समन्वयक किंवा पालकांच्या संपर्क क्रमांकाद्वारे नोंदणी करू शकतात. ईमेल असणे अनिवार्य नाही.',
      a_hi: 'हाँ! विद्यार्थी अपने स्कूल समन्वयक या अभिभावक के संपर्क नंबर द्वारा पंजीकरण कर सकते हैं। ईमेल अनिवार्य नहीं है।',
    },
    {
      q: 'How does the online General AI Quiz work in Round 1?',
      q_mr: 'फेरी १ मधील ऑनलाइन सामान्य AI क्विझ कशी काम करते?',
      q_hi: 'चरण 1 में ऑनलाइन सामान्य AI क्विज़ कैसे काम करता है?',
      a: 'On the announced competition date, students log in via mobile or computer. They have 15 minutes to solve 10 multiple choice questions. The timer runs continuously and scores are automatically calculated.',
      a_mr: 'जाहीर होणाऱ्या तारखेला विद्यार्थी मोबाईल किंवा संगणकावरून लॉगिन करतील. १० बहुपर्यायी प्रश्न सोडवण्यासाठी १५ मिनिटांचा वेळ दिला जाईल. टायमर अखंड चालू राहील आणि निकाल स्वयंचलित मोजले जातील.',
      a_hi: 'घोषित होने वाली तिथि पर छात्र मोबाइल या कंप्यूटर से लॉगिन करेंगे। 10 बहुविकल्पीय प्रश्न हल करने के लिए 15 मिनट मिलेंगे। टाइमर चलेगा और अंक स्वतः निर्धारित होंगे।',
    },
    {
      q: 'What AI tools can be used for Round 2 Image Generation?',
      q_mr: 'फेरी २ प्रतिमा निर्मितीसाठी कोणती AI साधने वापरली जाऊ शकतात?',
      q_hi: 'चरण 2 इमेज जेनरेशन के लिए कौन से AI टूल्स का उपयोग किया जा सकता है?',
      a: 'Students can use any accessible, safe generative AI tool such as Bing Image Creator (DALL-E 3), Canva Magic Media, or Adobe Firefly. Students must submit their exact prompt text alongside the image.',
      a_mr: 'विद्यार्थी बिंग इमेज क्रिएटर (DALL-E 3), कॅनव्हा मॅजिक मीडिया किंवा अ‍ॅडोब फायरफ्लाय यांसारखी कोणतीही विनामूल्य व सुरक्षित साधने वापरू शकतात. प्रतिमेसोबत वापरलेला प्रॉम्प्ट देणे बंधनकारक आहे.',
      a_hi: 'छात्र बिंग इमेज क्रिएटर, कैनवा मैजिक मीडिया या एडोब फायरफ्लाई जैसे किसी भी सुरक्षित टूल का उपयोग कर सकते हैं। छवि के साथ उपयोग किया गया प्रॉम्प्ट लिखना अनिवार्य है।',
    },
    {
      q: 'What is the format of Round 3 AI Concept Challenge?',
      q_mr: 'फेरी ३ AI संकल्पना आव्हानाचे स्वरूप काय आहे?',
      q_hi: 'चरण 3 AI कॉन्सेप्ट चुनौती का स्वरूप क्या है?',
      a: 'Finalists submit a structured problem statement proposing an innovative AI solution for a real local issue (e.g. smart onion storage, rural healthcare alert, automated drip irrigation) within the official submission window.',
      a_mr: 'पात्र विद्यार्थी स्थानिक समस्येवर (उदा. कांदा साठवणूक, ग्रामीण आरोग्य मदत, स्वयंचलित ठिबक सिंचन) व्यावहारिक AI उपायाची संकल्पना दिलेल्या मुदतीत सादर करतील.',
      a_hi: 'चयनित छात्र स्थानीय समस्या (जैसे प्याज भंडारण, ग्रामीण स्वास्थ्य सहायता, स्वचालित ड्रिप सिंचाई) पर व्यावहारिक AI समाधान की रूपरेखा निर्धारित समय सीमा में प्रस्तुत करेंगे।',
    },
    {
      q: 'How can a school register as an authorized participating school?',
      q_mr: 'शाळा अधिकृत सहभागी शाळा म्हणून कशी नोंदणी करू शकते?',
      q_hi: 'कोई विद्यालय आधिकारिक रूप से कैसे पंजीकृत हो सकता है?',
      a: 'School principals or appointed coordinators can register their school through the School Coordinator portal. Our administrator verifies the credentials within 24 hours.',
      a_mr: 'शाळेचे मुख्याध्यापक किंवा समन्वयक शिक्षक "शाळा समन्वयक पोर्टल" वरून शाळेची नोंदणी करू शकतात. २४ तासांत प्रशासकाद्वारे पडताळणी केली जाते.',
      a_hi: 'विद्यालय के प्रधानाचार्य या समन्वयक शिक्षक "स्कूल समन्वयक पोर्टल" से विद्यालय का पंजीकरण कर सकते हैं। 24 घंटे में सत्यापन किया जाता है।',
    },
    {
      q: 'How is student data protected?',
      q_mr: 'विद्यार्थ्यांच्या डेटाची सुरक्षा कशी केली जाते?',
      q_hi: 'छात्रों के डेटा की सुरक्षा कैसे की जाती है?',
      a: 'We strictly follow Indian child data protection standards. We do not collect biometric data or Aadhaar. Student contact details are never exposed to the public.',
      a_mr: 'आम्ही भारतीय बाल डेटा संरक्षण मानकांचे पालन करतो. बायोमेट्रिक किंवा आधार डेटा गोळा केला जात नाही. विद्यार्थ्यांची वैयक्तिक संपर्क माहिती कधीही सार्वजनिक केली जात नाही.',
      a_hi: 'हम भारतीय बाल डेटा सुरक्षा मानकों का पालन करते हैं। बायोमेट्रिक या आधार डेटा एकत्र नहीं किया जाता है। व्यक्तिगत संपर्क जानकारी कभी सार्वजनिक नहीं की जाती।',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-3">
        <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
          Knowledge Base
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          {t('faqTitle')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          {t('faqSubtitle')}
        </p>
      </div>

      <div className="space-y-3.5">
        {fullFaqs.map((faq, i) => {
          const isOpen = openIndex === i;
          const qText = language === 'mr' ? faq.q_mr : language === 'hi' ? faq.q_hi : faq.q;
          const aText = language === 'mr' ? faq.a_mr : language === 'hi' ? faq.a_hi : faq.a;

          return (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm transition"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-slate-800 hover:text-blue-600"
              >
                <span>{qText}</span>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-2 text-xs sm:text-sm text-slate-600 border-t border-slate-100 leading-relaxed bg-slate-50/50">
                  {aText}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
