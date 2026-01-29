import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertParticipantSchema, 
  insertProgrammeSchema, 
  insertResourceSchema, 
  insertProgressEntrySchema,
  insertLearningModuleSchema,
  insertModuleProgressSchema,
  insertMockInterviewSchema,
  insertInterviewMessageSchema
} from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Participants API
  app.get("/api/participants", async (req, res) => {
    try {
      const participants = await storage.getParticipants();
      res.json(participants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participants" });
    }
  });

  app.get("/api/participants/:id", async (req, res) => {
    try {
      const participant = await storage.getParticipant(req.params.id);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch participant" });
    }
  });

  app.post("/api/participants", async (req, res) => {
    try {
      const parsed = insertParticipantSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid participant data", details: parsed.error.errors });
      }
      const participant = await storage.createParticipant(parsed.data);
      res.status(201).json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to create participant" });
    }
  });

  app.patch("/api/participants/:id", async (req, res) => {
    try {
      const participant = await storage.updateParticipant(req.params.id, req.body);
      if (!participant) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.json(participant);
    } catch (error) {
      res.status(500).json({ error: "Failed to update participant" });
    }
  });

  app.delete("/api/participants/:id", async (req, res) => {
    try {
      const success = await storage.deleteParticipant(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Participant not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete participant" });
    }
  });

  // Programmes API
  app.get("/api/programmes", async (req, res) => {
    try {
      const programmes = await storage.getProgrammes();
      res.json(programmes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch programmes" });
    }
  });

  app.get("/api/programmes/:id", async (req, res) => {
    try {
      const programme = await storage.getProgramme(req.params.id);
      if (!programme) {
        return res.status(404).json({ error: "Programme not found" });
      }
      res.json(programme);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch programme" });
    }
  });

  app.post("/api/programmes", async (req, res) => {
    try {
      const parsed = insertProgrammeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid programme data", details: parsed.error.errors });
      }
      const programme = await storage.createProgramme(parsed.data);
      res.status(201).json(programme);
    } catch (error) {
      res.status(500).json({ error: "Failed to create programme" });
    }
  });

  app.patch("/api/programmes/:id", async (req, res) => {
    try {
      const programme = await storage.updateProgramme(req.params.id, req.body);
      if (!programme) {
        return res.status(404).json({ error: "Programme not found" });
      }
      res.json(programme);
    } catch (error) {
      res.status(500).json({ error: "Failed to update programme" });
    }
  });

  app.delete("/api/programmes/:id", async (req, res) => {
    try {
      const success = await storage.deleteProgramme(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Programme not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete programme" });
    }
  });

  // Resources API
  app.get("/api/resources", async (req, res) => {
    try {
      const resources = await storage.getResources();
      res.json(resources);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resources" });
    }
  });

  app.get("/api/resources/:id", async (req, res) => {
    try {
      const resource = await storage.getResource(req.params.id);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch resource" });
    }
  });

  app.post("/api/resources", async (req, res) => {
    try {
      const parsed = insertResourceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid resource data", details: parsed.error.errors });
      }
      const resource = await storage.createResource(parsed.data);
      res.status(201).json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to create resource" });
    }
  });

  app.patch("/api/resources/:id", async (req, res) => {
    try {
      const resource = await storage.updateResource(req.params.id, req.body);
      if (!resource) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ error: "Failed to update resource" });
    }
  });

  app.delete("/api/resources/:id", async (req, res) => {
    try {
      const success = await storage.deleteResource(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Resource not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete resource" });
    }
  });

  // Progress Entries API
  app.get("/api/progress", async (req, res) => {
    try {
      const participantId = req.query.participantId as string | undefined;
      const entries = await storage.getProgressEntries(participantId);
      res.json(entries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch progress entries" });
    }
  });

  app.post("/api/progress", async (req, res) => {
    try {
      const parsed = insertProgressEntrySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid progress entry data", details: parsed.error.errors });
      }
      const entry = await storage.createProgressEntry(parsed.data);
      res.status(201).json(entry);
    } catch (error) {
      res.status(500).json({ error: "Failed to create progress entry" });
    }
  });

  // Learning Modules API
  app.get("/api/learning-modules", async (req, res) => {
    try {
      const programmeId = req.query.programmeId as string | undefined;
      const modules = await storage.getLearningModules(programmeId);
      res.json(modules);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch learning modules" });
    }
  });

  app.get("/api/learning-modules/:id", async (req, res) => {
    try {
      const module = await storage.getLearningModule(req.params.id);
      if (!module) {
        return res.status(404).json({ error: "Learning module not found" });
      }
      res.json(module);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch learning module" });
    }
  });

  // Module Progress API
  app.get("/api/module-progress", async (req, res) => {
    try {
      const participantId = req.query.participantId as string;
      if (!participantId) {
        return res.status(400).json({ error: "participantId is required" });
      }
      const progress = await storage.getModuleProgress(participantId);
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch module progress" });
    }
  });

  app.post("/api/module-progress", async (req, res) => {
    try {
      const parsed = insertModuleProgressSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid module progress data", details: parsed.error.errors });
      }
      const progress = await storage.createModuleProgress(parsed.data);
      res.status(201).json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to create module progress" });
    }
  });

  app.patch("/api/module-progress/:id", async (req, res) => {
    try {
      const progress = await storage.updateModuleProgress(req.params.id, req.body);
      if (!progress) {
        return res.status(404).json({ error: "Module progress not found" });
      }
      res.json(progress);
    } catch (error) {
      res.status(500).json({ error: "Failed to update module progress" });
    }
  });

  // Mock Interviews API
  app.get("/api/mock-interviews", async (req, res) => {
    try {
      const participantId = req.query.participantId as string | undefined;
      const interviews = await storage.getMockInterviews(participantId);
      res.json(interviews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch mock interviews" });
    }
  });

  app.get("/api/mock-interviews/:id", async (req, res) => {
    try {
      const interview = await storage.getMockInterview(req.params.id);
      if (!interview) {
        return res.status(404).json({ error: "Mock interview not found" });
      }
      const messages = await storage.getInterviewMessages(req.params.id);
      res.json({ ...interview, messages });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch mock interview" });
    }
  });

  app.post("/api/mock-interviews", async (req, res) => {
    try {
      const parsed = insertMockInterviewSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid mock interview data", details: parsed.error.errors });
      }
      const interview = await storage.createMockInterview(parsed.data);
      
      // Get programme details for context
      const programme = await storage.getProgramme(interview.programmeId);
      const programmeCategory = programme?.category || "general";
      
      // Generate first interview question using AI
      const systemPrompt = `You are an experienced hiring manager conducting a mock job interview for a ${interview.roleTitle} position in the ${programmeCategory} creative field. 
Your goal is to help young creatives prepare for real job interviews.
Ask one clear, industry-relevant interview question. Be encouraging but professional.
Focus on skills relevant to their training programme and the role they're applying for.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Start the interview for a ${interview.roleTitle} position. Ask your first question.` }
        ],
        max_completion_tokens: 500,
      });

      const firstQuestion = response.choices[0]?.message?.content || "Tell me about yourself and what interests you about this role.";
      
      // Save the first question
      await storage.createInterviewMessage({
        interviewId: interview.id,
        role: "interviewer",
        content: firstQuestion,
        createdAt: new Date().toISOString(),
      });

      const messages = await storage.getInterviewMessages(interview.id);
      res.status(201).json({ ...interview, messages });
    } catch (error) {
      console.error("Error creating mock interview:", error);
      res.status(500).json({ error: "Failed to create mock interview" });
    }
  });

  // Submit answer to interview question and get AI feedback + next question
  app.post("/api/mock-interviews/:id/respond", async (req, res) => {
    try {
      const { answer } = req.body;
      if (!answer) {
        return res.status(400).json({ error: "Answer is required" });
      }

      const interview = await storage.getMockInterview(req.params.id);
      if (!interview) {
        return res.status(404).json({ error: "Mock interview not found" });
      }

      // Save the candidate's answer
      await storage.createInterviewMessage({
        interviewId: interview.id,
        role: "candidate",
        content: answer,
        createdAt: new Date().toISOString(),
      });

      // Get conversation history
      const messages = await storage.getInterviewMessages(interview.id);
      const programme = await storage.getProgramme(interview.programmeId);
      const programmeCategory = programme?.category || "general";

      // Build conversation for AI
      const conversationHistory = messages.map(m => ({
        role: m.role === "interviewer" ? "assistant" as const : "user" as const,
        content: m.content
      }));

      const systemPrompt = `You are an experienced hiring manager conducting a mock job interview for a ${interview.roleTitle} position in the ${programmeCategory} creative field.
Your response must be valid JSON with this exact structure:
{
  "feedback": "Constructive feedback on their answer (2-3 sentences)",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area to improve 1", "area to improve 2"],
  "score": <number 1-10>,
  "nextQuestion": "Your next interview question (or null if interview should end)",
  "shouldEnd": <boolean - true if 4+ questions asked>
}

Be encouraging and supportive while providing honest, actionable feedback. Focus on helping young creatives build confidence.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.2",
        messages: [
          { role: "system", content: systemPrompt },
          ...conversationHistory,
          { role: "user", content: answer }
        ],
        max_completion_tokens: 800,
      });

      const aiResponseText = response.choices[0]?.message?.content || "";
      
      let aiResponse;
      try {
        // Try to parse JSON from the response
        const jsonMatch = aiResponseText.match(/\{[\s\S]*\}/);
        aiResponse = JSON.parse(jsonMatch ? jsonMatch[0] : aiResponseText);
      } catch {
        // Fallback if JSON parsing fails
        aiResponse = {
          feedback: "Good effort! Keep practicing to refine your interview skills.",
          strengths: ["Shows enthusiasm"],
          improvements: ["Add more specific examples"],
          score: 7,
          nextQuestion: "Can you tell me about a project you're proud of?",
          shouldEnd: false
        };
      }

      // Update the candidate's message with feedback and score
      const candidateMessage = messages[messages.length - 1];
      if (candidateMessage && candidateMessage.role === "candidate") {
        // Note: We're creating a new message for feedback rather than updating
      }

      // If interview should continue, add the next question
      if (!aiResponse.shouldEnd && aiResponse.nextQuestion) {
        await storage.createInterviewMessage({
          interviewId: interview.id,
          role: "interviewer",
          content: aiResponse.nextQuestion,
          createdAt: new Date().toISOString(),
        });
      } else {
        // End the interview and provide overall assessment
        const totalScore = Math.round(aiResponse.score * 10);
        await storage.updateMockInterview(interview.id, {
          status: "completed",
          overallScore: totalScore,
          overallFeedback: aiResponse.feedback,
          completedAt: new Date().toISOString(),
        });
      }

      const updatedMessages = await storage.getInterviewMessages(interview.id);
      const updatedInterview = await storage.getMockInterview(interview.id);

      res.json({
        interview: updatedInterview,
        messages: updatedMessages,
        feedback: aiResponse.feedback,
        strengths: aiResponse.strengths,
        improvements: aiResponse.improvements,
        score: aiResponse.score,
        isComplete: aiResponse.shouldEnd,
      });
    } catch (error) {
      console.error("Error processing interview response:", error);
      res.status(500).json({ error: "Failed to process interview response" });
    }
  });

  // Complete/end interview early
  app.post("/api/mock-interviews/:id/complete", async (req, res) => {
    try {
      const interview = await storage.getMockInterview(req.params.id);
      if (!interview) {
        return res.status(404).json({ error: "Mock interview not found" });
      }

      const messages = await storage.getInterviewMessages(interview.id);
      const candidateAnswers = messages.filter(m => m.role === "candidate");
      
      // Calculate overall score based on number of questions answered
      const baseScore = Math.min(candidateAnswers.length * 15, 85);
      
      await storage.updateMockInterview(interview.id, {
        status: "completed",
        overallScore: baseScore,
        overallFeedback: `You completed ${candidateAnswers.length} question(s). Keep practicing to improve your interview skills!`,
        completedAt: new Date().toISOString(),
      });

      const updatedInterview = await storage.getMockInterview(interview.id);
      res.json(updatedInterview);
    } catch (error) {
      res.status(500).json({ error: "Failed to complete interview" });
    }
  });

  return httpServer;
}
