import { Router } from 'express';
import { NoteController } from '../controllers/note.controller.js';

const router = Router();

// Endpoint to generate study notes using Gemini
router.post('/generate', NoteController.generate);

// Endpoint to save generated study notes to Supabase
router.post('/save', NoteController.save);

// Endpoint to fetch all saved study notes
router.get('/', NoteController.getAll);

// Endpoint to delete a study note by ID
router.delete('/:id', NoteController.delete);

export default router;
