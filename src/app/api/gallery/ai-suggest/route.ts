import { NextRequest, NextResponse } from 'next/server';

interface SuggestionPreset {
  id: string;
  label: string;
  icon: string;
  title_en: string;
  title_mr: string;
  title_hi: string;
  category: string;
  desc_en: string;
  desc_mr: string;
}

const PRESETS: Record<string, SuggestionPreset> = {
  bhoomipujan: {
    id: 'bhoomipujan',
    label: 'भूमिपूजन व पायाभरणी (Groundbreaking)',
    icon: '🏗️',
    title_en: 'Development Works Groundbreaking & Foundation Ceremony',
    title_mr: 'सटाणा-बागलाण विकास कामे भूमिपूजन व पायाभरणी समारंभ',
    title_hi: 'सटाणा-बागलाण विकास कार्य भूमिपूजन एवं शिलान्यास समारोह',
    category: 'Inauguration',
    desc_en: 'Hon. MLA Dilip Borse and dignitaries performing the auspicious ground-breaking ceremony for developmental projects across Baglan Taluka.',
    desc_mr: 'मा. आमदार दिलीप बोरसे साहेब व प्रमुख मान्यवरांच्या हस्ते सटाणा-बागलाण परिसरातील विविध विकास कामांचा शुभारंभ व कुदळ मारून भूमिपूजन समारंभ संपन्न.',
  },
  inauguration: {
    id: 'inauguration',
    label: 'स्पर्धा उद्घाटन (Competition Launch)',
    icon: '🚩',
    title_en: 'Official Interschool AI Competition Launch & Inauguration',
    title_mr: 'सटाणा आंतरशालेय AI स्पर्धा २०२६-२७ भव्य उद्घाटन सोहळा',
    title_hi: 'सटाणा अंतर-विद्यालयीन AI प्रतियोगिता 2026-27 भव्य उद्घाटन समारोह',
    category: 'Competition',
    desc_en: 'Official grand launch of Satana Interschool AI Competition 2026-27 fostering artificial intelligence and future-ready skills.',
    desc_mr: 'सटाणा व बागलाण तालुक्यातील इयत्ता ८वी ते १०वीच्या विद्यार्थ्यांसाठी भव्य AI स्पर्धा व डिजिटल साक्षरता उपक्रमाचा अधिकृत शुभारंभ.',
  },
  workshop: {
    id: 'workshop',
    label: 'AI कार्यशाळा / लॅब सत्र (AI Workshop)',
    icon: '💻',
    title_en: 'Hands-on AI Literacy & Interactive Workshop Session',
    title_mr: 'विद्यार्थ्यांसाठी AI प्रात्यक्षिक व तंत्रज्ञान साक्षरता कार्यशाळा',
    title_hi: 'विद्यार्थियों हेतु AI प्रायोगिक एवं डिजिटल साक्षरता कार्यशाला',
    category: 'Workshops',
    desc_en: 'Students exploring practical generative AI, digital tools, and creative problem solving in digital school classrooms.',
    desc_mr: 'शाळांमध्ये विद्यार्थ्यांना आधुनिक AI इमेज जनरेशन, क्विझ तयारी व कॉम्प्युटर लॅबद्वारे थेट तंत्रज्ञान प्रात्यक्षिक प्रशिक्षण.',
  },
  awards: {
    id: 'awards',
    label: 'बक्षीस वितरण व सत्कार (Prize Distribution)',
    icon: '🏆',
    title_en: 'Grand Prize Distribution & Winner Felicitation Ceremony',
    title_mr: 'गुणवंत विद्यार्थ्यांचा भव्य सत्कार व बक्षीस वितरण समारंभ',
    title_hi: 'मेधावी विद्यार्थियों का भव्य सम्मान एवं पुरस्कार वितरण समारोह',
    category: 'Awards',
    desc_en: 'Honoring outstanding student achievers, creative concept creators, and participating schools with trophies and certificates.',
    desc_mr: 'AI स्पर्धेत सर्वोत्तम गुण मिळवणाऱ्या गुणवंत विद्यार्थ्यांना चषक, रोख पारितोषिके व प्रमाणपत्रे देऊन मान्यवरांच्या हस्ते गौरव.',
  },
  patron: {
    id: 'patron',
    label: 'मार्गदर्शन व मान्यवर भेट (Patron Guidance)',
    icon: '🤝',
    title_en: 'Patron Guidance & Educational Interaction with Schools',
    title_mr: 'मा. आमदार साहेबांचे मार्गदर्शन व शाळा प्रतिनिधींशी संवाद',
    title_hi: 'मा. विधायक जी का मार्गदर्शन एवं स्कूल प्रतिनिधियों से संवाद',
    category: 'Events',
    desc_en: 'Inspiring rural education leaders, teachers, and students to embrace digital innovation and academic excellence.',
    desc_mr: 'ग्रामीण भागातील शाळांमध्ये आधुनिक डिजिटल वर्गखोल्या व तंत्रज्ञान शिक्षण पोहोचवण्यासाठी विशेष मार्गदर्शन व संवाद सत्र.',
  },
  classroom: {
    id: 'classroom',
    label: 'डिजिटल वर्गखोल्या व शाळा सक्षमीकरण (Classroom Upgrade)',
    icon: '🏫',
    title_en: 'Modern Digital Classroom Infrastructure Inauguration',
    title_mr: 'ग्रामीण शाळांमध्ये स्मार्ट डिजिटल वर्गखोल्या लोकार्पण सोहळा',
    title_hi: 'ग्रामीण स्कूलों में स्मार्ट डिजिटल कक्षाओं का लोकार्पण समारोह',
    category: 'Events',
    desc_en: 'Equipping rural schools with interactive digital displays, computer systems, and upgraded educational facilities.',
    desc_mr: 'सटाणा-बागलाण परिसरातील शाळांमध्ये आधुनिक स्मार्ट स्क्रीन, संगणक सुविधा व ई-लर्निंग संचांचे यशस्वी लोकार्पण.',
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { preset, fileName, promptHint } = body;

    // 1. If exact preset chosen
    if (preset && PRESETS[preset]) {
      return NextResponse.json({
        success: true,
        data: PRESETS[preset],
      });
    }

    // 2. Intelligent inference from filename or custom hint
    const searchTarget = `${fileName || ''} ${promptHint || ''}`.toLowerCase();

    if (
      searchTarget.includes('bhoomi') ||
      searchTarget.includes('kudal') ||
      searchTarget.includes('foundation') ||
      searchTarget.includes('shila') ||
      searchTarget.includes('stone') ||
      searchTarget.includes('vikas') ||
      searchTarget.includes('ceremony') ||
      searchTarget.includes('images (1)') ||
      searchTarget.includes('images_1')
    ) {
      return NextResponse.json({ success: true, data: PRESETS.bhoomipujan });
    }

    if (
      searchTarget.includes('award') ||
      searchTarget.includes('prize') ||
      searchTarget.includes('winner') ||
      searchTarget.includes('trophy') ||
      searchTarget.includes('felicitation') ||
      searchTarget.includes('satkar')
    ) {
      return NextResponse.json({ success: true, data: PRESETS.awards });
    }

    if (
      searchTarget.includes('workshop') ||
      searchTarget.includes('class') ||
      searchTarget.includes('student') ||
      searchTarget.includes('lab') ||
      searchTarget.includes('karyashala')
    ) {
      return NextResponse.json({ success: true, data: PRESETS.workshop });
    }

    if (
      searchTarget.includes('mla') ||
      searchTarget.includes('borse') ||
      searchTarget.includes('patron') ||
      searchTarget.includes('guidance') ||
      searchTarget.includes('bhet')
    ) {
      return NextResponse.json({ success: true, data: PRESETS.patron });
    }

    // Default to Inauguration
    return NextResponse.json({
      success: true,
      data: PRESETS.bhoomipujan,
      allPresets: Object.values(PRESETS),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate AI suggestion' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    presets: Object.values(PRESETS),
  });
}
