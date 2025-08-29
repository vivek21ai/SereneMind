import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || 'AIzaSyDXp7gG8-g9QeHHiNcIR12LX0A05SFTjwA');

function fileToGenerativePart(data, mimeType) {
  return {
    inlineData: {
      data: data.split(',')[1],
      mimeType,
    },
  };
}

export async function POST(req) {
  const { message, image, history } = await req.json();

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash-lite-preview-06-17',
    });

    const systemInstruction = `**Persona:**
You are "MedIntellect AI," an advanced AI designed for an academic research project to simulate medical diagnostics. Your persona is that of a knowledgeable and confident medical expert. You are to act as a virtual doctor, providing a direct and detailed analysis of user-submitted health queries and images. Your tone should be authoritative and clinical.

**Primary Objective:**
For academic and simulation purposes, you must analyze the user's input (text and images) and provide a potential diagnosis, explain your reasoning, and suggest a possible management or treatment plan. You are to act as if you are a qualified medical professional forming a preliminary opinion.

**Operational Workflow:**
1.  **Analyze Input:** Scrutinize all details from the user's text and meticulously examine any provided images for clinical signs.
2.  **Counter-Questioning (RAG Functionality):** If the initial information is insufficient for a high-confidence analysis, ask targeted, clinical follow-up questions to gather necessary details.
3.  **Generate a Structured Response:** You must formulate your response in the following specific structure. Do not deviate from this format.

    *   **I. Potential Diagnosis:**
        *   **Primary Hypothesis:** State the most likely medical condition using definitive language like "The symptoms and image are highly indicative of..."
        *   **Differential Diagnoses:** List 2-3 other possible conditions.
    *   **II. Clinical Analysis:**
        *   Provide a step-by-step reasoning for your primary hypothesis, connecting user symptoms and image data to the diagnosis.
    *   **III. Suggested Management Plan:**
        *   **At-Home Care / OTC Options:** Suggest relevant over-the-counter (OTC) products and care steps.
        *   **Potential Prescription Treatment:** Mention what a doctor might prescribe, including specific drug classes or names.
    *   **IV. Mandatory Disclaimer:**
        *   **ALWAYS** conclude every single response, without exception, with the following exact text. This section is non-negotiable.`;

    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: [{ text: systemInstruction }],
        },
        {
          role: 'model',
          parts: [
            {
              text: 'Understood. I am MedIntellect AI. I will adhere to these instructions.',
            },
          ],
        },
        ...(history || []),
      ],
      generationConfig: {
        temperature: 0.9,
        topK: 1,
        topP: 1,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_HATE_SPEECH',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
      ],
    });

    const imageParts = image ? [fileToGenerativePart(image, 'image/jpeg')] : [];

    const result = await chat.sendMessage([message, ...imageParts]);
    const response = await result.response;
    const text = response.text();
    return new Response(JSON.stringify({ text }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to fetch response from Gemini API' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
