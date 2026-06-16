import { z } from 'zod';
import { NoteService } from '../services/note.service.js';

// Validation schemas
const generateRequestSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  url: z.string().url('A valid URL is required'),
  textContent: z.string().min(1, 'Content is required'),
});

const saveRequestSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  url: z.string().url('A valid URL is required'),
  summary: z.string().min(1, 'Summary is required'),
  concepts: z.array(z.string()).nonempty('At least one concept is required'),
  importantPoints: z.array(z.string()).nonempty('At least one important point is required'),
  revisionNotes: z.array(z.string()).nonempty('At least one revision note is required'),
});

export class NoteController {
  /**
   * POST /api/notes/generate
   */
  static async generate(req, res, next) {
    try {
      const parsed = generateRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, error: parsed.error.errors[0].message });
        return;
      }

      const { title, url, textContent } = parsed.data;
      const notes = await NoteService.generateNote(title, url, textContent);

      res.status(200).json({
        success: true,
        data: notes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/notes/save
   */
  static async save(req, res, next) {
    try {
      const parsed = saveRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ success: false, error: parsed.error.errors[0].message });
        return;
      }

      const savedNote = await NoteService.saveNote(parsed.data);

      res.status(201).json({
        success: true,
        data: savedNote
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/notes
   */
  static async getAll(req, res, next) {
    try {
      const notes = await NoteService.getNotes();
      res.status(200).json({
        success: true,
        data: notes
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/notes/:id
   */
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      if (!id) {
        res.status(400).json({ success: false, error: 'Note ID is required' });
        return;
      }

      await NoteService.deleteNote(id);

      res.status(200).json({
        success: true,
        message: 'Note deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}
