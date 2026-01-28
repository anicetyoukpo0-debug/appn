'use server';

/**
 * @fileOverview A project report generation AI agent.
 *
 * - generateProjectReport - A function that handles the project report generation process.
 * - GenerateProjectReportInput - The input type for the generateProjectReport function.
 * - GenerateProjectReportOutput - The return type for the generateProjectReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProjectReportInputSchema = z.object({
  projectName: z.string().describe('The name of the project to generate a report for.'),
  projectStatus: z.string().describe('The current status of the project (e.g., In Progress, Completed, On Hold).'),
  projectProgress: z.number().describe('The progress of the project as a percentage (0-100).'),
  projectDeadline: z.string().describe('The deadline for the project (YYYY-MM-DD).'),
  projectPriority: z.string().describe('The priority level of the project (e.g., High, Medium, Low).'),
  projectMembers: z.string().describe('A comma separated list of project members.'),
  projectDescription: z.string().describe('A brief description of the project.'),
  risks: z.string().describe('Any identified risks associated with the project.'),
});

export type GenerateProjectReportInput = z.infer<typeof GenerateProjectReportInputSchema>;

const GenerateProjectReportOutputSchema = z.object({
  report: z.string().describe('A summary report of the project, including progress, risks, and overall status.'),
});

export type GenerateProjectReportOutput = z.infer<typeof GenerateProjectReportOutputSchema>;

export async function generateProjectReport(input: GenerateProjectReportInput): Promise<GenerateProjectReportOutput> {
  return generateProjectReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProjectReportPrompt',
  input: {schema: GenerateProjectReportInputSchema},
  output: {schema: GenerateProjectReportOutputSchema},
  prompt: `You are an expert project manager tasked with generating a concise summary report for a project.

  Based on the provided project details, create a report that summarizes the project's progress, identifies key risks, and provides an overall status assessment.

  Project Name: {{{projectName}}}
  Project Status: {{{projectStatus}}}
  Project Progress: {{{projectProgress}}}%
  Project Deadline: {{{projectDeadline}}}
  Project Priority: {{{projectPriority}}}
  Project Members: {{{projectMembers}}}
  Project Description: {{{projectDescription}}}
  Risks: {{{risks}}}

  Report:
`,
});

const generateProjectReportFlow = ai.defineFlow(
  {
    name: 'generateProjectReportFlow',
    inputSchema: GenerateProjectReportInputSchema,
    outputSchema: GenerateProjectReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      report: output!.report,
    };
  }
);
