import { ai, GEMINI_MODEL } from '../config/gemini.js';
import { supabase } from '../config/supabase.js';

// In-memory storage for mock database mode
let mockNotesDb = [
  {
    id: 'mock-react-notes',
    title: 'React Components & Props Reference',
    url: 'https://react.dev/reference/react/Component',
    summary: 'React components are the fundamental building blocks of React applications. They let you split the UI into independent, reusable pieces, and think about each piece in isolation.',
    concepts: [
      'Components: Reusable units of UI written as plain Javascript functions.',
      'Props: Read-only inputs passed from parent to child components.',
      'State: Component-local variables that trigger re-renders when updated.'
    ],
    importantPoints: [
      'React uses a one-way data flow model (downwards via props).',
      'Functional components are now the standard, supported by Hooks.',
      'Props must remain immutable within the child component.'
    ],
    revisionNotes: [
      'Components return JSX elements representing the UI.',
      'Props are read-only properties.',
      'State is private component data.'
    ],
    createdAt: new Date().toISOString()
  }
];

/**
 * Checks if mock mode should be active based on credentials.
 */
function isMockMode() {
  const geminiKey = process.env.GEMINI_API_KEY || '';
  const supabaseUrl = process.env.SUPABASE_URL || '';

  return (
    geminiKey === '' ||
    geminiKey.startsWith('your_') ||
    geminiKey === 'placeholder-key' ||
    supabaseUrl === '' ||
    supabaseUrl.startsWith('your_') ||
    supabaseUrl === 'placeholder-url'
  );
}

export class NoteService {
  /**
   * Generates structured study notes from webpage content using Gemini 2.5 Flash
   */
  static async generateNote(title, url, textContent) {
    if (!textContent || textContent.trim() === '') {
      throw new Error('Webpage content is empty. Cannot generate notes.');
    }

    if (isMockMode()) {
      console.log('Running in MOCK mode: Simulating Gemini 2.5 Flash API call...');
      // Simulate API latency
      await new Promise(resolve => setTimeout(resolve, 1500));
      return {
        summary: `This page about "${title}" discusses key features, structures, and use-cases. It explains how concepts are organized to optimize learning and quick revision.`,
        concepts: [
          `Core Concept: Understanding ${title} structure.`,
          'Prerequisite definitions and terminologies.',
          'Underlying logic and theoretical architecture.'
        ],
        importantPoints: [
          'Key point A: Focuses on efficiency and standard compliance.',
          'Key point B: Direct application of the concepts in modern development.',
          'Key point C: Best practices and optimization strategies.'
        ],
        revisionNotes: [
          'Summary: Easy to digest concepts.',
          'Retention: Key points focused on memory hooks.',
          'Revision: High-level overview read in under 1 minute.'
        ]
      };
    }

    console.log('Running in PRODUCTION mode: Calling Gemini 2.5 Flash API...');
    const prompt = `
Title: ${title}
URL: ${url}

Content:
${textContent.slice(0, 35000)} // Truncating to avoid token limits for very large pages
`;

    const responseSchema = {
      type: 'object',
      properties: {
        summary: {
          type: 'string',
          description: 'A concise explanation of the page in 3-5 lines.'
        },
        concepts: {
          type: 'array',
          items: { type: 'string' },
          description: 'Key concepts from the page, focusing on learning (bullet points).'
        },
        importantPoints: {
          type: 'array',
          items: { type: 'string' },
          description: 'Important points/takeaways from the page (bullet points).'
        },
        revisionNotes: {
          type: 'array',
          items: { type: 'string' },
          description: 'Very short memory-friendly bullets designed for quick review.'
        }
      },
      required: ['summary', 'concepts', 'importantPoints', 'revisionNotes']
    };

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction: `You are an expert learning assistant.

Your task is to convert educational content into concise study notes.

Return:
1. Quick Summary
2. Key Concepts
3. Important Points
4. Revision Notes

Rules:
- Be concise.
- Use bullet points.
- Focus on learning.
- Focus on retention.
- Remove unnecessary information.
- Make notes easy to revise later.
- Keep outputs structured and consistent.`,
          responseMimeType: 'application/json',
          responseSchema: responseSchema,
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error('Gemini returned an empty response.');
      }

      const parsed = JSON.parse(text);
      return parsed;
    } catch (error) {
      console.error('Error generating notes from Gemini:', error);
      throw new Error(`Failed to generate notes: ${error.message}`);
    }
  }

  /**
   * Saves a note in Supabase database
   */
  static async saveNote(noteData) {
    if (isMockMode()) {
      console.log('Running in MOCK mode: Saving note in-memory...');
      const mockNote = {
        id: `mock-uuid-${Math.random().toString(36).substring(2, 9)}`,
        title: noteData.title,
        url: noteData.url,
        summary: noteData.summary,
        concepts: noteData.concepts,
        importantPoints: noteData.importantPoints,
        revisionNotes: noteData.revisionNotes,
        createdAt: new Date().toISOString()
      };
      mockNotesDb.unshift(mockNote);
      return mockNote;
    }

    console.log('Running in PRODUCTION mode: Querying Supabase database insert...');
    const { data, error } = await supabase
      .from('notes')
      .insert([
        {
          title: noteData.title,
          url: noteData.url,
          summary: noteData.summary,
          concepts: noteData.concepts,
          important_points: noteData.importantPoints,
          revision_notes: noteData.revisionNotes
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Error inserting note in Supabase:', error);
      throw new Error(`Database error: ${error.message}`);
    }

    return {
      id: data.id,
      title: data.title,
      url: data.url,
      summary: data.summary,
      concepts: data.concepts,
      importantPoints: data.important_points,
      revisionNotes: data.revision_notes,
      createdAt: data.created_at
    };
  }

  /**
   * Fetches all notes from Supabase
   */
  static async getNotes() {
    if (isMockMode()) {
      console.log('Running in MOCK mode: Retrieving in-memory notes...');
      return mockNotesDb;
    }

    console.log('Running in PRODUCTION mode: Querying Supabase database select...');
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching notes from Supabase:', error);
      throw new Error(`Database error: ${error.message}`);
    }

    return (data || []).map(row => ({
      id: row.id,
      title: row.title,
      url: row.url,
      summary: row.summary,
      concepts: row.concepts,
      importantPoints: row.important_points,
      revisionNotes: row.revision_notes,
      createdAt: row.created_at
    }));
  }

  /**
   * Deletes a note by id from Supabase
   */
  static async deleteNote(id) {
    if (isMockMode()) {
      console.log('Running in MOCK mode: Deleting in-memory note...');
      const initialLength = mockNotesDb.length;
      mockNotesDb = mockNotesDb.filter(n => n.id !== id);
      return mockNotesDb.length < initialLength;
    }

    console.log('Running in PRODUCTION mode: Querying Supabase database delete...');
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting note from Supabase:', error);
      throw new Error(`Database error: ${error.message}`);
    }

    return true;
  }
}
