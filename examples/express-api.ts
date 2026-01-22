/**
 * Example: Using the API in a Node.js Server
 */

import express, { Request, Response } from 'express';
import { analyzeURL, analyzeHTML, generateHTMLReport } from '../src/index';
import { TestResult } from '../src/types';

const app = express();
app.use(express.json());
app.use(express.static('public'));

// Store analysis results
const results: Map<string, TestResult> = new Map();

/**
 * POST /api/analyze
 * Analyze a URL or HTML content
 */
app.post('/api/analyze', async (req: Request, res: Response) => {
  try {
    const { url, html, wcagLevel = 'AA' } = req.body;

    if (!url && !html) {
      return res.status(400).json({ error: 'URL or HTML required' });
    }

    let result: TestResult;

    if (html) {
      result = analyzeHTML(html, { wcagLevel });
    } else {
      result = await analyzeURL(url, { wcagLevel, includePerformance: true });
    }

    // Store result
    const resultId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    results.set(resultId, result);

    res.json({
      id: resultId,
      score: result.score,
      summary: result.summary,
      issues: result.issues
    });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

/**
 * GET /api/analyze/:id
 * Retrieve analysis results
 */
app.get('/api/analyze/:id', (req: Request, res: Response) => {
  const result = results.get(req.params.id);

  if (!result) {
    return res.status(404).json({ error: 'Analysis not found' });
  }

  res.json(result);
});

/**
 * GET /api/analyze/:id/report
 * Generate HTML report
 */
app.get('/api/analyze/:id/report', (req: Request, res: Response) => {
  const result = results.get(req.params.id);

  if (!result) {
    return res.status(404).json({ error: 'Analysis not found' });
  }

  const html = generateHTMLReport(result);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

/**
 * GET /api/analyze/:id/summary
 * Get summary only
 */
app.get('/api/analyze/:id/summary', (req: Request, res: Response) => {
  const result = results.get(req.params.id);

  if (!result) {
    return res.status(404).json({ error: 'Analysis not found' });
  }

  res.json({
    url: result.url,
    title: result.pageTitle,
    score: result.score,
    summary: result.summary,
    timestamp: result.timestamp
  });
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'accessibility-analyzer' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Accessibility API Server running on port ${PORT}`);
  console.log(`POST http://localhost:${PORT}/api/analyze`);
  console.log(`GET  http://localhost:${PORT}/api/analyze/:id`);
  console.log(`GET  http://localhost:${PORT}/api/analyze/:id/report`);
});

export default app;
