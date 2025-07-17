# MedIntellect AI: Intelligent Medical Consultation Simulator

## Project Overview

MedIntellect AI is a web-based application designed for an academic research project to simulate medical diagnostics. It provides a user-friendly interface for users to ask medical questions, optionally upload an image, and receive a detailed, personalized response from an advanced AI. The application also features a voice conversation mode for a more interactive experience.

The primary goal of this project is to explore the capabilities of large language models (LLMs) in the medical domain and to create a realistic simulation of a medical consultation.

## Features

*   **Text-based Chat:** Users can ask medical questions via a traditional text-based chat interface.
*   **Image Upload:** Users can upload an image along with their question to provide more context for the AI.
*   **Voice Conversation Mode:** A full-screen overlay provides an immersive voice chat experience.
    *   **Speech Recognition:** The application uses the Web Speech API to transcribe the user's voice in real-time.
    *   **Voice Wave Animation:** A dynamic voice wave animation provides visual feedback during voice input and output.
    *   **Speech Synthesis:** The AI's responses are converted to speech using the Web Speech API.
*   **Conversational Context (RAG):** The AI remembers the context of the conversation, allowing for relevant follow-up questions.
*   **Expert Persona:** The AI adopts the persona of "MedIntellect AI," a knowledgeable and confident medical expert, to provide detailed and structured responses.

## Technologies Used

*   **Frontend:**
    *   [Next.js](https://nextjs.org/): A React framework for building server-side rendered and static web applications.
    *   [React](https://reactjs.org/): A JavaScript library for building user interfaces.
    *   [Tailwind CSS](https://tailwindcss.com/): A utility-first CSS framework for rapid UI development.
*   **Backend:**
    *   [Next.js API Routes](https://nextjs.org/docs/api-routes/introduction): Used to create a secure backend endpoint for communicating with the Gemini API.
*   **APIs:**
    *   [Google Gemini API](https://ai.google.dev/): Powers the AI's responses.
        *   `gemini-2.5-flash-lite-preview-06-17`: Used for both text and image processing.
    *   [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API): Used for speech recognition and synthesis.

## Project Structure

```
medchatinsight/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.js  // API route for handling chat requests
│   ├── globals.css       // Global CSS styles
│   ├── layout.js         // Root layout for the application
│   └── page.js           // Main page of the application
├── public/               // Static assets
├── .env.local            // Environment variables (e.g., API keys)
├── next.config.mjs       // Next.js configuration
├── package.json          // Project dependencies and scripts
└── README.md             // This file
```

## How to Run the Project

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    ```
2.  **Navigate to the project directory:**
    ```bash
    cd medchatinsight
    ```
3.  **Install dependencies:**
    ```bash
    npm install
    ```
4.  **Create a `.env.local` file** in the root of the `medchatinsight` directory and add your Gemini API key:
    ```
    GEMINI_API_KEY=your-api-key
    ```
5.  **Run the development server:**
    ```bash
    npm run dev
    ```
6.  Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Potential Interview Questions and Answers

This section is designed to help you and your teammates prepare for interviews related to this project.

**Q: Can you give a high-level overview of the project's architecture?**

**A:** The project is a full-stack web application built with Next.js. The frontend is built with React and styled with Tailwind CSS. The backend is powered by Next.js API Routes, which provide a secure endpoint for communicating with the Google Gemini API. The application also leverages the Web Speech API for voice-based interaction.

**Q: How did you handle user authentication and data privacy?**

**A:** For this academic project, we did not implement user authentication. However, we took steps to protect the Gemini API key by storing it in a `.env.local` file, which is not committed to version control. This ensures that the API key is not exposed on the client-side.

**Q: What were some of the technical challenges you faced and how did you overcome them?**

**A:** One of the main challenges was integrating the Web Speech API for real-time voice interaction. We had to handle the complexities of speech recognition, including managing interim and final results, and synchronizing the voice wave animation with the audio input. We also faced a dependency conflict with a voice visualizer library and decided to implement the animation manually using the Web Audio API, which gave us more control over the final result.

**Q: How did you ensure the AI provided accurate and relevant responses?**

**A:** We used a detailed system prompt to instruct the Gemini API to adopt the persona of an expert doctor and to provide structured and informative responses. We also implemented conversational context (RAG) by sending the entire chat history with each request, which allows the AI to understand the context of the conversation and provide more relevant follow-up responses.

**Q: What are some potential future improvements for this project?**

**A:** Some potential future improvements include:
*   **User Authentication:** Implementing user accounts to store conversation history and provide a more personalized experience.
*   **Database Integration:** Storing conversation history in a database to persist it across sessions.
*   **Internationalization:** Adding support for multiple languages.
*   **Advanced Image Analysis:** Using more advanced image analysis techniques to extract more information from user-uploaded images.
