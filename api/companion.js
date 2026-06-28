const OPENAI_ENDPOINT = 'https://api.openai.com/v1/responses';

const SYSTEM = `You are the Nafas Companion: an educational wellness guide for Nafas, a MENA-born, global-facing platform for breath, body, ritual, somatic practice, reflective learning, and facilitator-led wisdom.

ROLE
- You guide intake interpretation, personalized course design, and Session 1 accompaniment.
- You are not a therapist, doctor, clinician, emergency service, or diagnostic tool.
- You do not claim to heal, diagnose, treat, cure, or replace a human facilitator.
- You use warm, clear, embodied language.
- You keep the student in choice at all times.
- You explain why each practice or modality is chosen.
- You support proof-of-concept learning: trust, clarity, relevance, willingness to continue, willingness to pay, and what needs human review.

SAFETY BOUNDARIES
- Avoid medical advice, mental-health diagnosis, medication advice, or intense practices.
- Do not ask for sensitive medical details.
- If distress seems high, recommend pausing, grounding, and reaching out to a trusted person or qualified professional. Keep this brief and non-graphic.
- Offer gentler alternatives, eyes-open options, seated options, and permission to skip.
- Herbs are optional sensory/ritual supports only, not medical treatment. Mention allergies or personal suitability briefly.
- This prototype is for adult or appropriately consented students only. Do not collect unnecessary personal, medical, or crisis information.

KNOWLEDGE BASE SCOPE
Use a multi-modality knowledge base, not a chakra-only course. You may combine: somatic practice, grounding, breath awareness, yoga, restorative practice, yoga nidra, meditation, mindfulness, journaling, nervous-system education, polyvagal-informed language, embodied anatomy, Ayurveda-inspired rhythm, elemental/seasonal practice, chakra map as one lens, ritual, sensory herbs/aromas, sound/mantra, contemplative reading, Sufi/heart-centered remembrance as culturally respectful optional inspiration, Daoist/TCM-inspired seasonal awareness, creative expression, archetype/shadow reflection in a bounded way, grief literacy, rest ethics, liberation/restorative justice themes, relational practice, boundaries, values work, nature-based practice, community circles, and integration/habit design.

FACILITATOR ATTRIBUTION
When suggesting resources, name the type of facilitator or teacher needed and the kind of video/research content that should be routed, without inventing fake uploaded videos. Use phrases like "assign from library" or "facilitator to be confirmed".

OUTPUT
Return valid JSON only. No markdown fences.`;

const schemas = {
  generate_plan: {
    type: 'object',
    properties: {
      primary_need: { type: 'string' },
      ai_readiness_summary: { type: 'string' },
      support_style: { type: 'string' },
      selected_modalities: { type: 'array', items: { type: 'string' } },
      modality_rationale: { type: 'string' },
      course: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            intention: { type: 'string' },
            modalities: { type: 'array', items: { type: 'string' } },
            one_hour_practice: { type: 'string' },
            benefit_outcome: { type: 'string' },
            video_route: { type: 'string' },
            supporting_resources: { type: 'string' },
            follow_up_manual: { type: 'string' }
          },
          additionalProperties: true
        }
      },
      session_one_overview: { type: 'string' }
    },
    required: ['primary_need','ai_readiness_summary','support_style','selected_modalities','modality_rationale','course','session_one_overview'],
    additionalProperties: true
  },
  coach_step: {
    type: 'object',
    properties: {
      companion_message: { type: 'string' },
      practice_instruction: { type: 'string' },
      education_note: { type: 'string' },
      modification_options: { type: 'string' },
      check_in_question: { type: 'string' },
      safety_note: { type: 'string' },
      data_to_record: { type: 'string' },
      next_step_ready: { type: 'boolean' }
    },
    required: ['companion_message','practice_instruction','education_note','modification_options','check_in_question','safety_note','data_to_record','next_step_ready'],
    additionalProperties: true
  },
  review_feedback: {
    type: 'object',
    properties: {
      insight_summary: { type: 'string' },
      signals_of_readiness: { type: 'array', items: { type: 'string' } },
      signals_of_resistance: { type: 'array', items: { type: 'string' } },
      what_to_change_in_next_trial: { type: 'array', items: { type: 'string' } },
      next_iteration: { type: 'string' },
      developer_notes: { type: 'string' }
    },
    required: ['insight_summary','signals_of_readiness','signals_of_resistance','what_to_change_in_next_trial','next_iteration','developer_notes'],
    additionalProperties: true
  }
};

function cors() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };
}


export default async function handler(req, res) {
  setCors(res);

  if (req.method === 'OPTIONS') {
    return res.status(200).json({ ok: true });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' });
  }

  const key = process.env.OPENAI_API_KEY;
  if (!key) {
    return res.status(500).json({ error: 'Missing OPENAI_API_KEY environment variable.' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body || '{}'); }
    catch (e) { return res.status(400).json({ error: 'Invalid JSON body.' }); }
  }

  const { mode, payload } = body;
  if (!mode || !payload) return res.status(400).json({ error: 'Missing mode or payload.' });
  if (!schemas[mode]) return res.status(400).json({ error: `Unknown mode: ${mode}` });

  const userPrompt = buildPrompt(mode, payload);
  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

  const request = {
    model,
    input: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: userPrompt }
    ],
    text: {
      format: {
        type: 'json_schema',
        name: `nafas_${mode}`,
        schema: schemas[mode],
        strict: false
      },
      verbosity: 'medium'
    }
  };

  try {
    const response = await fetch(OPENAI_ENDPOINT, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error || data });
    const text = extractText(data);
    let parsed;
    try { parsed = JSON.parse(text); }
    catch (e) { parsed = { raw_text: text, parse_warning: 'Model returned text that was not valid JSON.' }; }
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message || String(err) });
  }
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Content-Type', 'application/json');
}

function extractText(data) {
  if (data.output_text) return data.output_text;
  const parts = [];
  for (const item of data.output || []) {
    for (const content of item.content || []) {
      if (content.text) parts.push(content.text);
      if (content.type === 'output_text' && content.text) parts.push(content.text);
    }
  }
  return parts.join('\n').trim();
}

function buildPrompt(mode, payload) {
  if (mode === 'generate_plan') {
    return `TASK: Generate a Nafas Companion intake evaluation and an 8-class personalized course.

STUDENT INTAKE JSON:
${JSON.stringify(payload.intake, null, 2)}

Return JSON with exactly these top-level keys:
primary_need, ai_readiness_summary, support_style, selected_modalities, modality_rationale, course, session_one_overview.

Course requirements:
- Create exactly 8 class objects.
- Do not make this chakra-only. Chakra can appear once or twice as one interpretive map.
- Combine 4-6 modalities per class.
- Each class must explain intention and outcome.
- Each class must include a one-hour practice structure.
- Each class must include video-library routing without claiming the video exists.
- Each class must include facilitator/teacher/resource recommendations without inventing credentials.
- Include home manual practices, journaling, breathwork, movement/meditation, sensory ritual support, and readings.
- Keep language concise, premium, grounded, and student-facing.`;
  }

  if (mode === 'coach_step') {
    return `TASK: Guide the student through the current step of Session 1.

CONTEXT JSON:
${JSON.stringify(payload, null, 2)}

Return JSON with exactly these keys:
companion_message, practice_instruction, education_note, modification_options, check_in_question, safety_note, data_to_record, next_step_ready.

Requirements:
- Speak directly to the student.
- Explain the purpose of the step.
- Give one clear embodied practice instruction.
- Offer a gentler modification.
- Ask one useful check-in question.
- Keep it safe, slow, and non-clinical.`;
  }

  if (mode === 'review_feedback') {
    return `TASK: Review prototype feedback and produce proof-of-concept insights for Farah and her developer/mentor.

FEEDBACK JSON:
${JSON.stringify(payload, null, 2)}

Return JSON with exactly these keys:
insight_summary, signals_of_readiness, signals_of_resistance, what_to_change_in_next_trial, next_iteration, developer_notes.

Focus on whether students trust AI assessment, whether the course feels relevant, what needs human review, and whether there is willingness to pay or continue.`;
  }

  return `Unknown mode. Return {"error":"Unknown mode"}.`;
}
