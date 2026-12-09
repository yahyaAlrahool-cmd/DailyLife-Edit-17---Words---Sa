import type {
  ConnectedReadingArtifact,
  ConnectedReadingParagraph,
  OxfordVocabularyEntry,
  WritingExerciseItem,
} from "@/lib/simple/vocab-stage/schemas";

interface StoryChapterBlock {
  startOrder: number;
  endOrder: number;
  titleEn: string;
  titleAr: string;
  paragraph: ConnectedReadingParagraph;
}

const CHAPTER_BLOCKS: readonly StoryChapterBlock[] = [
  {
    startOrder: 1,
    endOrder: 10,
    titleEn: "Across From the Small Theater",
    titleAr: "في الجهة المقابلة للمسرح الصغير",
    paragraph: {
      id: "p-1-10",
      text: "On Saturday morning, Tariq checks the address of a community center right across the street from his home. Above the main door, a bright sign shows the weekend schedule. Inside, there is an interesting activity about short films. A friendly actor and a young actress explain how they plan an action scene. They talk about simple steps: write clear lines, add small details, and practice slowly.",
      arabic:
        "في صباح يوم السبت، يتحقق طارق من عنوان مركز مجتمعي يقع في الجهة المقابلة لمنزله عبر الشارع. فوق الباب الرئيسي، تُظهر لافتة واضحة جدول عطلة نهاية الأسبوع. في الداخل، هناك نشاط ممتع عن الأفلام القصيرة. يشرح ممثل ودود وممثلة شابة كيف يخططان لمشهد حركة. يتحدثان عن خطوات بسيطة: اكتب جملاً واضحة، وأضف تفاصيل صغيرة، وتدرّب ببطء.",
    },
  },
  {
    startOrder: 11,
    endOrder: 20,
    titleEn: "Fresh Air and Helpful Advice",
    titleAr: "هواء نقي ونصيحة مفيدة",
    paragraph: {
      id: "p-11-20",
      text: "After lunch, Tariq meets an adult learner named Sami near the garden bench. Two years ago, at the age of twenty-five, Sami felt afraid to speak English with anyone. One wise teacher gave him simple advice: step outside for fresh air every afternoon, read one short story, and try again the next day. Tariq smiles because he can agree completely with that habit.",
      arabic:
        "بعد الغداء، يلتقي طارق بمتعلم بالغ يُدعى سامي قرب مقعد الحديقة. منذ سنتين، في عمر الخامسة والعشرين، كان سامي يشعر بالخوف من التحدث بالإنجليزية مع أي شخص. قدم له معلم حكيم نصيحة بسيطة: اخرج لاستنشاق الهواء النقي كل بعد ظهر، واقرأ قصة قصيرة، وحاول مرة أخرى في اليوم التالي. يبتسم طارق لأنه يتفق تماماً مع هذه العادة.",
    },
  },
  {
    startOrder: 21,
    endOrder: 30,
    titleEn: "A Calm Hour at the Airport",
    titleAr: "ساعة هادئة في المطار",
    paragraph: {
      id: "p-21-30",
      text: "By five o'clock, both friends drive to the city airport to welcome Tariq's cousin. All the screens show a short delay, and one tired traveler looks angry near the gate. Tariq also notices a small animal resting quietly inside a travel bag. To pass the time, Sami always keeps another word puzzle ready. He shares an amazing answer with a child nearby, and everyone feels calmer.",
      arabic:
        "بحلول الساعة الخامسة، يقود الصديقان السيارة إلى مطار المدينة لاستقبال ابن عم طارق. تُظهر كل الشاشات تأخيراً قصيراً، ويبدو أحد المسافرين المتعبين غاضباً قرب البوابة. يلاحظ طارق أيضاً حيواناً صغيراً يستريح بهدوء داخل حقيبة سفر. لتمضية الوقت، يحتفظ سامي دائماً بلعبة كلمات أخرى جاهزة. يشارك إجابة مذهلة مع طفل قريب، فيشعر الجميع بهدوء أكبر.",
    },
  },
  {
    startOrder: 31,
    endOrder: 40,
    titleEn: "Settling Into the April Apartment",
    titleAr: "الاستقرار في شقة أبريل",
    paragraph: {
      id: "p-31-40",
      text: "In April, Tariq helps his family move into a sunny apartment in a quiet area with green trees around the street. Does anyone leave anything behind? No—Tariq carries the final box under his right arm and checks every room twice. When the first neighbors arrive at the door, his mother hands each guest a crisp red apple without any hesitation.",
      arabic:
        "في شهر أبريل، يساعد طارق عائلته على الانتقال إلى شقة مشمسة في منطقة هادئة تحيط بها الأشجار الخضراء حول الشارع. هل ترك أحد أي شيء خلفه؟ لا — يحمل طارق الصندوق الأخير تحت ذراعه اليمنى ويتفقد كل غرفة مرتين. وعندما يصل الجيران الأوائل إلى الباب، تقدم والدته لكل ضيف تفاحة حمراء مقرمشة دون أي تردد.",
    },
  },
  {
    startOrder: 41,
    endOrder: 50,
    titleEn: "Aunt Nadia's August Art Morning",
    titleAr: "صباح الفن مع العمة نادية في أغسطس",
    paragraph: {
      id: "p-41-50",
      text: "Later in August, right before autumn begins, Tariq visits his aunt Nadia at the city gallery. She works there as a part-time guide and knows every local artist. At ten o'clock, she asks Tariq to read a short art article near the main painting. He finishes reading aloud to three visitors, and Aunt Nadia smiles warmly: 'Your voice sounded clear and awesome today!'",
      arabic:
        "لاحقاً في شهر أغسطس، وقبل أن يبدأ فصل الخريف مباشرة، يزور طارق عمته نادية في معرض المدينة. تعمل هناك كمرشدة بدوام جزئي وتعرف كل فنان محلي. في الساعة العاشرة، تطلب من طارق قراءة مقال فني قصير قرب اللوحة الرئيسية. ينهي القراءة بصوت عالٍ أمام ثلاثة زوار، وتبتسم العمة نادية بحرارة: «كان صوتك واضحاً ورائعاً اليوم!»",
    },
  },
];

const FULL_50_STORY: {
  titleEn: string;
  titleAr: string;
  paragraphs: readonly ConnectedReadingParagraph[];
} = {
  titleEn: "Aunt Nadia's April and August Plans",
  titleAr: "خطط العمة نادية في أبريل وأغسطس",
  paragraphs: [
    {
      id: "full-p1",
      text: "My aunt Nadia lives in a bright apartment in a quiet area across the street from a community park. Above her kitchen window, she keeps a small shelf for art books and travel notes. In April, Aunt Nadia started a new weekend activity for adult neighbors who wanted to practice English. At four o'clock in the afternoon, everyone sat around her wooden table with a red apple and cold juice. 'Do not feel afraid to try again,' she said warmly. 'Write your address, check your age on the form if you like, and add five new words to your notebook.'",
      arabic:
        "تعيش عمتي نادية في شقة مشرقة في منطقة هادئة في الجهة المقابلة لحديقة الحي. وفوق نافذة مطبخها، تحتفظ برف صغير لكتب الفن وملاحظات السفر. في شهر أبريل، بدأت العمة نادية نشاطاً جديداً لعطلة نهاية الأسبوع للجيران البالغين الذين أرادوا ممارسة الإنجليزية. في الساعة الرابعة بعد الظهر، جلس الجميع حول طاولتها الخشبية مع تفاحة حمراء وعصير بارد. قالت بدفء: «لا تشعروا بالخوف من المحاولة مرة أخرى. اكتبوا عناوينكم، وأضيفوا خمس كلمات جديدة إلى دفاتركم».",
    },
    {
      id: "full-p2",
      text: "Two years ago, Aunt Nadia worked as a guide at a small museum, and she also wrote a short article about local artists. An actor and a young actress often visited her class after theater rehearsal. One evening, a new student named Sami looked angry because an action film had fast speech he could not understand. 'Is anyone able to answer this?' he asked. Nadia listened calmly and gave him clear advice. 'We all start slowly,' she told him. 'I agree that fast speech feels hard, so start with calm stories and fresh air.'",
      arabic:
        "منذ سنتين، عملت العمة نادية كمرشدة في متحف صغير، وكتبت أيضاً مقالاً قصيراً عن الفنانين المحليين. وكان ممثل وممثلة شابة يزوران صفها غالباً بعد تدريبات المسرح. ذات مساء، بدا طالب جديد يُدعى سامي غاضباً لأن فيلم حركة كان فيه حديث سريع لم يستطع فهمه. سأل: «هل يستطيع أي شخص الإجابة عن هذا؟» استمعت نادية بهدوء وقدمت له نصيحة واضحة: «كلنا نبدأ ببطء. أتفق أن الحديث السريع يبدو صعباً، لذا ابدأ بالقصص الهادئة واستنشق الهواء النقي».",
    },
    {
      id: "full-p3",
      text: "In August, just before autumn winds arrived, Aunt Nadia planned an amazing trip to visit an old friend. Did she forget anything before going to the airport? She checked her bag carefully: passport, ticket, and another green notebook under her arm. There was not any rain outside, and a gentle cat—her favorite pet animal—watched from the sofa. When we arrived at the departure gate, I asked about her return date. 'I always come back before September,' she smiled, 'and I will bring you a special gift!'",
      arabic:
        "في شهر أغسطس، وقبل وصول رياح الخريف مباشرة، خططت العمة نادية لرحلة مذهلة لزيارة صديقة قديمة. هل نسيت أي شيء قبل الذهاب إلى المطار؟ تفقدت حقيبتها بعناية: جواز السفر، والتذكرة، ودفتر ملاحظات أخضر آخر تحت ذراعها. لم يكن هناك أي مطر في الخارج، وكانت قطة لطيفة — حيوانها الأليف المفضل — تراقب من الأريكة. وعندما وصلنا إلى بوابة المغادرة، سألتها عن موعد عودتها. ابتسمت وقالت: «أعود دائماً قبل سبتمبر، وسأحضر لك هدية مميزة!»",
    },
    {
      id: "full-p4",
      text: "At the end of the afternoon, Aunt Nadia looked back through the glass window and waved. Anyone watching could see an artist sketching families near the café, while travelers read and talked about their journeys. Every small effort in English brings an awesome reward when you keep going step by step.",
      arabic:
        "في نهاية فترة بعد الظهر، التفتت العمة نادية عبر النافذة الزجاجية ولوّحت بيدها. كان بإمكان أي شخص يراقب المشهد أن يرى فناناً يرسم العائلات قرب المقهى، بينما يقرأ المسافرون ويتحدثون عن رحلاتهم. كل جهد صغير في الإنجليزية يجلب ثمرة رائعة عندما تستمر خطوة بخطوة.",
    },
  ],
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractWordsFromPassageText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z'\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^['-]+|['-]+$/g, ""))
    .filter(Boolean);
}

export function auditEntryCoverageInText(
  entries: readonly OxfordVocabularyEntry[],
  fullText: string,
): {
  coveredEntryIds: string[];
  missingEntryIds: string[];
  usedWords: string[];
  coveragePct: number;
} {
  const lower = fullText.toLowerCase();
  const coveredEntryIds: string[] = [];
  const missingEntryIds: string[] = [];
  const usedWords: string[] = [];

  for (const entry of entries) {
    const matched = entry.acceptedForms.some((form) => {
      const pattern = new RegExp(`\\b${escapeRegExp(form.toLowerCase())}\\b`, "i");
      return pattern.test(lower);
    });
    if (matched) {
      coveredEntryIds.push(entry.id);
      usedWords.push(entry.word);
    } else {
      missingEntryIds.push(entry.id);
    }
  }

  const coveragePct =
    entries.length > 0 ? Math.round((coveredEntryIds.length / entries.length) * 100) : 100;

  return { coveredEntryIds, missingEntryIds, usedWords, coveragePct };
}

export function buildReadingCacheKey(entries: readonly OxfordVocabularyEntry[]): string {
  const sorted = [...entries].sort((a, b) => a.order - b.order);
  const cefr = sorted[0]?.cefr ?? "A1";
  if (
    sorted.length === 50 &&
    sorted[0]?.order === 1 &&
    sorted[sorted.length - 1]?.order === 50
  ) {
    return `${cefr}:1:50`;
  }
  return `${cefr}:${sorted.map((e) => e.order).join(",")}`;
}

export function buildConnectedReadingForEntries(
  entries: readonly OxfordVocabularyEntry[],
): ConnectedReadingArtifact {
  const sorted = [...entries].sort((a, b) => a.order - b.order);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const startOrder = first?.order ?? 1;
  const endOrder = last?.order ?? startOrder;
  const count = sorted.length;
  const cefr = first?.cefr ?? "A1";
  const cacheKey = buildReadingCacheKey(sorted);

  // Full 1..50 curated flagship passage
  if (startOrder === 1 && endOrder === 50 && count === 50) {
    const paragraphs = FULL_50_STORY.paragraphs.map((p) => ({ ...p }));
    const combinedText = paragraphs.map((p) => p.text).join(" ");
    const audit = auditEntryCoverageInText(sorted, combinedText);
    const wordCount = extractWordsFromPassageText(combinedText).length;
    return {
      cacheKey,
      cefr,
      startOrder,
      endOrder,
      wordCount,
      titleEn: FULL_50_STORY.titleEn,
      titleAr: FULL_50_STORY.titleAr,
      paragraphs,
      coveredEntryIds: audit.coveredEntryIds,
      usedWords: audit.usedWords,
    };
  }

  // Pick only chapter blocks that actually contain assigned entry orders
  const orderSet = new Set(sorted.map((e) => e.order));
  const matchingBlocks = CHAPTER_BLOCKS.filter((b) => {
    for (let o = b.startOrder; o <= b.endOrder; o += 1) {
      if (orderSet.has(o)) return true;
    }
    return false;
  });
  const paragraphs: ConnectedReadingParagraph[] =
    matchingBlocks.length > 0
      ? matchingBlocks.map((b) => ({ ...b.paragraph }))
      : [{ ...CHAPTER_BLOCKS[0]!.paragraph }];

  // Verify 100% coverage for any custom sequential slice; append a concise natural wrap sentence if any entry is missing
  let combinedText = paragraphs.map((p) => p.text).join(" ");
  let audit = auditEntryCoverageInText(sorted, combinedText);

  if (audit.missingEntryIds.length > 0) {
    const missingEntries = sorted.filter((e) => audit.missingEntryIds.includes(e.id));
    const additionsEn = missingEntries
      .map((e) => e.examples[0]?.en ?? `We practiced the word ${e.acceptedForms[0] ?? e.word}.`)
      .join(" ");
    const additionsAr = missingEntries
      .map((e) => e.examples[0]?.ar ?? `تدرّبنا على كلمة ${e.word}.`)
      .join(" ");
    paragraphs.push({
      id: `p-extra-${startOrder}-${endOrder}`,
      text: additionsEn,
      arabic: additionsAr,
    });
    combinedText = paragraphs.map((p) => p.text).join(" ");
    audit = auditEntryCoverageInText(sorted, combinedText);
  }

  const titleEn =
    matchingBlocks.length === 1
      ? matchingBlocks[0]!.titleEn
      : `Tariq and Aunt Nadia (${startOrder}–${endOrder})`;
  const titleAr =
    matchingBlocks.length === 1
      ? matchingBlocks[0]!.titleAr
      : `طارق والعمة نادية (${startOrder}–${endOrder})`;

  return {
    cacheKey,
    cefr,
    startOrder,
    endOrder,
    wordCount: extractWordsFromPassageText(combinedText).length,
    titleEn,
    titleAr,
    paragraphs,
    coveredEntryIds: audit.coveredEntryIds,
    usedWords: audit.usedWords,
  };
}

/**
 * Activity A: Strictly TEXT-BASED writing tasks tied directly to the Reading Passage.
 */
export function buildTextBasedWritingExercises(
  reading: ConnectedReadingArtifact,
  entries: readonly OxfordVocabularyEntry[],
): WritingExerciseItem[] {
  const isFull50 = reading.startOrder === 1 && reading.endOrder === 50;
  const sampleEntries = entries.slice(0, 6);
  const keyNoun =
    entries.find((e) => e.word === "apartment")?.word ??
    sampleEntries[0]?.acceptedForms[0] ??
    "story";
  const keyMonth =
    entries.find((e) => e.word === "April")?.word ??
    entries.find((e) => e.word === "August")?.word ??
    "weekend";

  if (isFull50) {
    return [
      {
        id: `${reading.cacheKey}-wa-1`,
        activity: "text_based",
        kind: "text_sentence",
        titleEn: "Task 1 · Story Sentence",
        titleAr: "المهمة 1 · جملة من النص",
        instructionEn:
          "Write one clear sentence describing where Aunt Nadia lives and what is across from her apartment.",
        instructionAr:
          "اكتب جملة واحدة واضحة تصف أين تعيش العمة نادية وماذا يوجد في الجهة المقابلة لشقتها.",
        promptEn: "Where does Aunt Nadia live according to the first paragraph?",
        promptAr: "أين تعيش العمة نادية حسب الفقرة الأولى؟",
        targetEntryIds: ["ox-a1-048", "ox-a1-034", "ox-a1-004", "ox-a1-037"],
        targetWords: ["aunt", "apartment", "across", "area"],
        targetCollocations: [],
        hintEn: "Mention her apartment, quiet area, and the park across the street.",
        hintAr: "اذكر شقتها والمنطقة الهادئة والحديقة في الجهة المقابلة.",
        minWords: 6,
        modelAnswerEn:
          "Aunt Nadia lives in a bright apartment in a quiet area across the street from a park.",
        modelAnswerAr: "تعيش العمة نادية في شقة مشرقة في منطقة هادئة في الجهة المقابلة للحديقة.",
        keyConcepts: ["nadias", "nadia", "apartment", "across", "park", "area", "street"],
      },
      {
        id: `${reading.cacheKey}-wa-2`,
        activity: "text_based",
        kind: "text_comprehension",
        titleEn: "Task 2 · Comprehension Response",
        titleAr: "المهمة 2 · إجابة فهم المقروء",
        instructionEn:
          "Explain in 1–2 sentences why Sami felt angry in class and what advice Aunt Nadia gave him.",
        instructionAr:
          "اشرح في جملة أو جملتين لماذا بدا سامي غاضباً في الصف وما النصيحة التي قدمتها له العمة نادية.",
        promptEn: "Why did Sami look angry, and how did Aunt Nadia help him?",
        promptAr: "لماذا بدا سامي غاضباً، وكيف ساعدته العمة نادية؟",
        targetEntryIds: ["ox-a1-027", "ox-a1-005", "ox-a1-012", "ox-a1-019"],
        targetWords: ["angry", "action", "advice", "agree"],
        targetCollocations: [],
        hintEn: "Refer to the fast action film and Nadia's advice to start calmly.",
        hintAr: "أشر إلى فيلم الحركة السريع ونصيحة نادية بالبدء بهدوء.",
        minWords: 8,
        modelAnswerEn:
          "Sami felt angry because the speech in the action film was too fast. Aunt Nadia gave him advice to start slowly with calm stories and fresh air.",
        modelAnswerAr:
          "شعر سامي بالغضب لأن الكلام في فيلم الحركة كان سريعاً جداً. قدمت له العمة نادية نصيحة بأن يبدأ ببطء مع القصص الهادئة والهواء النقي.",
        keyConcepts: ["sami", "angry", "fast", "film", "advice", "slowly", "stories", "calm"],
      },
      {
        id: `${reading.cacheKey}-wa-3`,
        activity: "text_based",
        kind: "text_completion",
        titleEn: "Task 3 · Story Reconstruction",
        titleAr: "المهمة 3 · إعادة بناء فكرة من النص",
        instructionEn:
          "Complete the story idea in your own words: In August, before autumn arrived, Aunt Nadia went to the airport...",
        instructionAr:
          "أكمل الفكرة من النص بأسلوبك: في أغسطس، قبل قدوم الخريف، ذهبت العمة نادية إلى المطار...",
        promptEn: "Write 2 sentences finishing what happened before and at the airport.",
        promptAr: "اكتب جملتين توضح بهما ما حدث قبل الذهاب إلى المطار وعند البوابة.",
        targetEntryIds: ["ox-a1-047", "ox-a1-049", "ox-a1-021", "ox-a1-040"],
        targetWords: ["August", "autumn", "airport", "arrive"],
        targetCollocations: [],
        hintEn: "Remember: use 'arrive at the gate/airport', never 'arrive to'.",
        hintAr: "تذكّر استخدام arrive at مع المطار أو البوابة، وليس arrive to.",
        minWords: 8,
        modelAnswerEn:
          "In August, before autumn arrived, Aunt Nadia checked her bag and carried a green notebook under her arm. When we arrived at the airport gate, she promised to return before September.",
        modelAnswerAr:
          "في أغسطس، قبل قدوم الخريف، تفقدت العمة نادية حقيبتها وحملت دفتراً أخضر تحت ذراعها. وعندما وصلنا إلى بوابة المطار، وعدت بالعودة قبل سبتمبر.",
        keyConcepts: ["august", "autumn", "bag", "notebook", "airport", "gate", "return"],
      },
      {
        id: `${reading.cacheKey}-wa-4`,
        activity: "text_based",
        kind: "text_independent",
        titleEn: "Task 4 · Short Independent Summary",
        titleAr: "المهمة 4 · ملخص قصير من فهمك",
        instructionEn:
          "Write a short summary (2–3 sentences) of the reading passage's main message for English learners.",
        instructionAr:
          "اكتب ملخصاً قصيراً (جملتين إلى ثلاث جمل) للرسالة الرئيسية في نص القراءة لمتعلمي الإنجليزية.",
        promptEn: "What is the main lesson of Aunt Nadia's story?",
        promptAr: "ما الفكرة الأساسية التي نتعلمها من قصة العمة نادية؟",
        targetEntryIds: ["ox-a1-024", "ox-a1-050", "ox-a1-016"],
        targetWords: ["always", "awesome", "again"],
        targetCollocations: [],
        hintEn: "Mention practicing step by step and not being afraid to try again.",
        hintAr: "اذكر التدريب خطوة بخطوة وعدم الخوف من المحاولة مجدداً.",
        minWords: 10,
        modelAnswerEn:
          "Aunt Nadia shows that learners improve when they practice together every week and never feel afraid to try again. Small daily actions always bring an awesome result.",
        modelAnswerAr:
          "تُظهر العمة نادية أن المتعلمين يتحسنون عندما يتدربون معاً كل أسبوع ولا يخافون أبداً من المحاولة مجدداً. الخطوات اليومية الصغيرة تجلب دائماً نتيجة رائعة.",
        keyConcepts: ["practice", "afraid", "again", "step", "daily", "english"],
      },
    ];
  }

  const firstParagraphSnippet = (reading.paragraphs[0]?.text.split(".")[0] ?? reading.titleEn).trim();
  const secondSentenceSnippet = (
    reading.paragraphs[0]?.text.split(".")[1] ?? firstParagraphSnippet
  ).trim();
  const focusWords = entries.slice(0, 4).map((e) => e.acceptedForms[0] ?? e.word);

  return [
    {
      id: `${reading.cacheKey}-wa-1`,
      activity: "text_based",
      kind: "text_sentence",
      titleEn: "Task 1 · Story Sentence",
      titleAr: "المهمة 1 · جملة من النص",
      instructionEn:
        "Write one clear sentence describing what happens at the start of the reading passage.",
      instructionAr: "اكتب جملة واحدة واضحة تصف ما يحدث في بداية نص القراءة.",
      promptEn: `Based on "${reading.titleEn}", what happens at the beginning?`,
      promptAr: `استناداً إلى نص "${reading.titleAr}"، ماذا يحدث في البداية؟`,
      targetEntryIds: entries.slice(0, 2).map((e) => e.id),
      targetWords: focusWords.slice(0, 2),
      targetCollocations: [],
      hintEn: `Opening context: "${firstParagraphSnippet}."`,
      hintAr: "استعن بالتفاصيل المذكورة في الجملة الأولى من النص.",
      minWords: 5,
      modelAnswerEn: `${firstParagraphSnippet}.`,
      modelAnswerAr: reading.paragraphs[0]?.arabic.split("،")[0] ?? reading.titleAr,
      keyConcepts: extractWordsFromPassageText(`${firstParagraphSnippet} ${secondSentenceSnippet}`).slice(0, 10),
    },
    {
      id: `${reading.cacheKey}-wa-2`,
      activity: "text_based",
      kind: "text_comprehension",
      titleEn: "Task 2 · Comprehension Question",
      titleAr: "المهمة 2 · سؤال فهم المقروء",
      instructionEn:
        "Answer in 1–2 complete sentences using specific details from the reading you just studied.",
      instructionAr:
        "أجب بجملة أو جملتين كاملتين مستخدماً تفاصيل محددة من نص القراءة الذي درسته للتو.",
      promptEn: "What helpful action or idea happens in the reading?",
      promptAr: "ما الفكرة أو التصرف المفيد الذي يظهر في النص؟",
      targetEntryIds: entries.slice(1, 4).map((e) => e.id),
      targetWords: focusWords.slice(1, 4),
      targetCollocations: [],
      hintEn: "Explain what the people in the passage do or share.",
      hintAr: "اشرح ما تفعله الشخصيات في النص.",
      minWords: 6,
      modelAnswerEn: `${secondSentenceSnippet}.`,
      modelAnswerAr: reading.paragraphs[0]?.arabic ?? reading.titleAr,
      keyConcepts: extractWordsFromPassageText(reading.paragraphs.map((p) => p.text).join(" ")).slice(0, 14),
    },
    {
      id: `${reading.cacheKey}-wa-3`,
      activity: "text_based",
      kind: "text_independent",
      titleEn: "Task 3 · Guided Passage Retelling",
      titleAr: "المهمة 3 · إعادة صياغة من النص",
      instructionEn:
        "Write 1–2 connected sentences summarizing the ending or main idea of the passage.",
      instructionAr: "اكتب جملة أو جملتين مترابطتين تلخص نهاية النص أو فكرته الرئيسية.",
      promptEn: `Summarize "${reading.titleEn}" in your own simple English.`,
      promptAr: `لخّص نص "${reading.titleAr}" بأسلوبك الإنجليزي البسيط.`,
      targetEntryIds: entries.slice(-2).map((e) => e.id),
      targetWords: entries.slice(-2).map((e) => e.acceptedForms[0] ?? e.word),
      targetCollocations: [],
      hintEn: "Keep your sentences clear and check capital letters and periods.",
      hintAr: "اجعل جملك واضحة وتحقق من الحروف الكبيرة في البداية والنقطة في النهاية.",
      minWords: 7,
      modelAnswerEn:
        "In this story, the characters stay calm, help each other, and practice English step by step.",
      modelAnswerAr:
        "في هذه القصة، تحافظ الشخصيات على هدوئها وتساعد بعضها البعض وتتدرب على الإنجليزية خطوة بخطوة.",
      keyConcepts: ["story", "tariq", "nadia", "calm", "help", "practice", "read", "english", "day", keyNoun.toLowerCase(), keyMonth.toLowerCase()],
    },
  ];
}

/**
 * Activity B: Strictly VOCABULARY & PHRASE WRITING tasks separate from Reading comprehension.
 */
export function buildVocabularyWritingExercises(
  entries: readonly OxfordVocabularyEntry[],
  cacheKey: string,
): WritingExerciseItem[] {
  const uniqueEntries = entries.length > 0 ? entries : [];
  if (uniqueEntries.length === 0) return [];

  const pick = (idx: number): OxfordVocabularyEntry =>
    uniqueEntries[Math.min(idx, uniqueEntries.length - 1)]!;

  if (uniqueEntries.length === 1) {
    const e1 = uniqueEntries[0]!;
    const c1 = e1.collocations[0]?.phrase ?? (e1.acceptedForms[0] ?? e1.word);
    return [
      {
        id: `${cacheKey}-wb-1`,
        activity: "vocabulary_based",
        kind: "vocab_collocation_fill",
        titleEn: "Exercise 1 · Phrase & Collocation Sentence",
        titleAr: "التمرين 1 · توظيف متلازمة لفظية في جملة",
        instructionEn: `Write a personal sentence using "${c1}" about your daily life.`,
        instructionAr: `اكتب جملة من حياتك اليومية تستخدم فيها التعبير "${c1}".`,
        promptEn: `Use "${c1}" in a complete A1 sentence.`,
        promptAr: `استخدم التعبير "${c1}" في جملة إنجليزية كاملة.`,
        targetEntryIds: [e1.id],
        targetWords: [e1.acceptedForms[0] ?? e1.word],
        targetCollocations: [c1],
        hintEn: `Reminder: "${e1.word}" = ${e1.arabicTranslation}`,
        hintAr: `تذكير: "${e1.word}" تعني ${e1.arabicTranslation}`,
        minWords: 4,
        modelAnswerEn: e1.collocations[0]?.exampleEn ?? e1.examples[0]!.en,
        modelAnswerAr: e1.collocations[0]?.exampleAr ?? e1.examples[0]!.ar,
        keyConcepts: [e1.acceptedForms[0] ?? e1.word],
      },
      {
        id: `${cacheKey}-wb-2`,
        activity: "vocabulary_based",
        kind: "vocab_sentence_build",
        titleEn: "Exercise 2 · Original Sentence",
        titleAr: "التمرين 2 · جملة جديدة من إنشائك",
        instructionEn: `Write your own original sentence using the word "${e1.word}".`,
        instructionAr: `اكتب جملة جديدة من إنشائك تستخدم فيها الكلمة "${e1.word}".`,
        promptEn: `Write a simple, clear sentence with "${e1.word}".`,
        promptAr: `اكتب جملة بسيطة وواضحة تحتوي على "${e1.word}".`,
        targetEntryIds: [e1.id],
        targetWords: [e1.acceptedForms[0] ?? e1.word],
        targetCollocations: e1.collocations.slice(0, 2).map((c) => c.phrase),
        hintEn: "Start with a capital letter and end with a period.",
        hintAr: "ابدأ بحرف كبير وأنهِ الجملة بنقطة.",
        minWords: 4,
        modelAnswerEn: e1.examples[1]?.en ?? e1.examples[0]!.en,
        modelAnswerAr: e1.examples[1]?.ar ?? e1.examples[0]!.ar,
        keyConcepts: [e1.acceptedForms[0] ?? e1.word],
      },
    ];
  }

  const e1 = pick(0);
  const e2 = pick(uniqueEntries.length >= 3 ? 1 : uniqueEntries.length - 1);
  const e3 = pick(Math.floor(uniqueEntries.length * 0.5));
  const e4 = pick(Math.floor(uniqueEntries.length * 0.75));
  const e5 = pick(uniqueEntries.length - 1);

  const c1 = e2.collocations[0]?.phrase ?? `${e2.acceptedForms[0] ?? e2.word}`;
  const c2 = e3.collocations[0]?.phrase ?? `${e3.acceptedForms[0] ?? e3.word}`;
  const c3 = e4.collocations[0]?.phrase ?? `${e4.acceptedForms[0] ?? e4.word}`;
  const c4 = e5.collocations[0]?.phrase ?? `${e5.acceptedForms[0] ?? e5.word}`;

  const pairSecond = e3.id === e1.id ? e5 : e3;
  const miniList = Array.from(new Set([e1, e2, e3, e4, e5])).slice(0, 4);

  return [
    {
      id: `${cacheKey}-wb-1`,
      activity: "vocabulary_based",
      kind: "vocab_collocation_fill",
      titleEn: "Exercise 1 · Phrase & Collocation Sentence",
      titleAr: "التمرين 1 · توظيف متلازمة لفظية في جملة",
      instructionEn: `Write a personal sentence using the target phrase "${c1}" about your own daily life.`,
      instructionAr: `اكتب جملة من حياتك اليومية تستخدم فيها التعبير المستهدف "${c1}" (${e2.collocations[0]?.arabic ?? e2.arabicTranslation}).`,
      promptEn: `Use "${c1}" in a complete A1 sentence.`,
      promptAr: `استخدم التعبير "${c1}" في جملة إنجليزية كاملة.`,
      targetEntryIds: [e2.id],
      targetWords: [e2.acceptedForms[0] ?? e2.word],
      targetCollocations: [c1],
      hintEn: `Meaning: "${e2.word}" = ${e2.arabicTranslation}`,
      hintAr: `المعنى: ${e2.collocations[0]?.arabic ?? e2.arabicTranslation}`,
      minWords: 4,
      modelAnswerEn: e2.collocations[0]?.exampleEn ?? e2.examples[0]!.en,
      modelAnswerAr: e2.collocations[0]?.exampleAr ?? e2.examples[0]!.ar,
      keyConcepts: [e2.acceptedForms[0] ?? e2.word],
    },
    {
      id: `${cacheKey}-wb-2`,
      activity: "vocabulary_based",
      kind: "vocab_sentence_build",
      titleEn: "Exercise 2 · Two-Word Sentence Builder",
      titleAr: "التمرين 2 · بناء جملة من كلمتين مستهدفتين",
      instructionEn: `Build one original sentence that correctly includes both "${e1.word}" and "${pairSecond.word}".`,
      instructionAr: `أنشئ جملة أصلية من عندك تجمع بشكل صحيح بين الكلمتين "${e1.word}" (${e1.arabicTranslation}) و "${pairSecond.word}" (${pairSecond.arabicTranslation}).`,
      promptEn: `Combine "${e1.word}" + "${pairSecond.word}" in one natural sentence.`,
      promptAr: `ادمج الكلمتين "${e1.word}" و "${pairSecond.word}" في جملة طبيعية واحدة.`,
      targetEntryIds: [e1.id, pairSecond.id],
      targetWords: [e1.acceptedForms[0] ?? e1.word, pairSecond.acceptedForms[0] ?? pairSecond.word],
      targetCollocations: [c2],
      hintEn: `Meaning reminder: "${e1.word}" = ${e1.arabicTranslation} · "${pairSecond.word}" = ${pairSecond.arabicTranslation}.`,
      hintAr: `تذكير بالمعنى: "${e1.word}" تعني ${e1.arabicTranslation}، و"${pairSecond.word}" تعني ${pairSecond.arabicTranslation}.`,
      minWords: 5,
      modelAnswerEn:
        pairSecond.examples[0]?.en ??
        `I used ${e1.acceptedForms[0]} ${pairSecond.acceptedForms[0]} today.`,
      modelAnswerAr: pairSecond.examples[0]?.ar ?? "استخدمت ذلك اليوم.",
      keyConcepts: [e1.acceptedForms[0] ?? e1.word, pairSecond.acceptedForms[0] ?? pairSecond.word],
    },
    {
      id: `${cacheKey}-wb-3`,
      activity: "vocabulary_based",
      kind: "vocab_collocation_sentence",
      titleEn: "Exercise 3 · Real-Life Collocation",
      titleAr: "التمرين 3 · تعبير عملي من حياتك",
      instructionEn: `Write a real-life sentence using the collocation "${c3}" (or the word "${e4.word}").`,
      instructionAr: `اكتب جملة واقعية عن يومك أو مدينتك تستخدم فيها التعبير "${c3}" أو الكلمة "${e4.word}".`,
      promptEn: `Write about yourself or your city using "${c3}".`,
      promptAr: `اكتب جملة عنك أو عن مدينتك مستخدماً "${c3}".`,
      targetEntryIds: [e4.id],
      targetWords: [e4.acceptedForms[0] ?? e4.word],
      targetCollocations: [c3],
      hintEn: `Meaning: ${e4.collocations[0]?.arabic ?? e4.arabicTranslation}`,
      hintAr: `المعنى: ${e4.collocations[0]?.arabic ?? e4.arabicTranslation}`,
      minWords: 4,
      modelAnswerEn: e4.collocations[0]?.exampleEn ?? e4.examples[0]!.en,
      modelAnswerAr: e4.collocations[0]?.exampleAr ?? e4.examples[0]!.ar,
      keyConcepts: [e4.acceptedForms[0] ?? e4.word],
    },
    {
      id: `${cacheKey}-wb-4`,
      activity: "vocabulary_based",
      kind: "vocab_connected_paragraph",
      titleEn: "Exercise 4 · Connected Mini-Paragraph",
      titleAr: "التمرين 4 · فقرة قصيرة مترابطة بالكلمات الجديدة",
      instructionEn: `Write 2–3 connected sentences using at least ${Math.min(3, miniList.length)} of these words: ${miniList.map((e) => e.word).join(", ")}.`,
      instructionAr: `اكتب جملتين إلى ثلاث جمل مترابطة مستخدماً ${Math.min(3, miniList.length)} كلمات على الأقل من: ${miniList.map((e) => e.word).join("، ")}.`,
      promptEn: `Use your new target words (and try "${c4}") in a short personal note.`,
      promptAr: "استخدم كلماتك الجديدة في فقرة قصيرة من كتابتك.",
      targetEntryIds: miniList.map((e) => e.id),
      targetWords: miniList.map((e) => e.acceptedForms[0] ?? e.word),
      targetCollocations: [c4],
      hintEn: "Write two short, clear sentences first, then check periods and capital letters.",
      hintAr: "اكتب جملتين قصيرتين واضحتين أولاً، ثم تأكد من علامات الترقيم.",
      minWords: 8,
      modelAnswerEn: `${e4.examples[0]?.en ?? ""} ${e5.examples[0]?.en ?? ""}`.trim(),
      modelAnswerAr: `${e4.examples[0]?.ar ?? ""} ${e5.examples[0]?.ar ?? ""}`.trim(),
      keyConcepts: miniList.map((e) => e.acceptedForms[0] ?? e.word),
    },
  ];
}
