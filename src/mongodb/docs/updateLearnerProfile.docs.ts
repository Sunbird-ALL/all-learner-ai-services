import { applyDecorators } from '@nestjs/common';
import {
  ApiBody,
  ApiForbiddenResponse,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';

const text = (example: string, description?: string) => ({
  type: 'string',
  example,
  ...(description ? { description } : {}),
});

const num = (example: number, description: string) => ({
  type: 'number',
  example,
  description,
});

/**
 * Swagger docs for POST /scores/updateLearnerProfile/<code>.
 * Same request and response schema for every language; only the name, code and sample text change.
 */
export function ApiUpdateLearnerProfile(
  languageName: string,
  code: string,
  sampleText: string,
) {
  return applyDecorators(
    ApiBody({
      description: `Request body for storing ${languageName} language learner profile data. Processes audio through ASR and evaluates pronunciation accuracy.`,
      schema: {
        type: 'object',
        properties: {
          original_text: text(
            sampleText,
            `The original ${languageName} text that the learner is attempting to read`,
          ),
          audio: text(
            'base64_encoded_audio_string',
            'Base64 encoded WAV audio file of the learner reading the text',
          ),
          session_id: text(
            'IYmeBW1g3GpJb1AE0fOpHCPhKxJG4zq6',
            'Unique session identifier',
          ),
          language: text(code, `Language code (${code} for ${languageName})`),
          date: {
            type: 'string',
            format: 'date-time',
            example: '2024-05-07T12:24:51.779Z',
            description: 'Timestamp of the recording',
          },
          sub_session_id: text(
            '4TsVQ28LWibb8Yi2uJg4DtLK3svIbIHe',
            'Unique sub-session identifier for grouping related attempts',
          ),
          contentId: text(
            'b70af0e5-0d74-4287-9548-4d491c714b0d',
            'Unique identifier for the content being practiced',
          ),
          contentType: text(
            'Sentence',
            'Type of content (Char, Word, Sentence, Paragraph)',
          ),
          mode: text('online', 'Processing mode (online/offline)'),
        },
        required: [
          'original_text',
          'session_id',
          'sub_session_id',
          'contentId',
          'contentType',
        ],
      },
    }),
    ApiResponse({
      status: 201,
      description: 'Successfully processed and stored learner profile data',
      schema: {
        type: 'object',
        properties: {
          status: text('success'),
          msg: text('Successfully stored data to learner profile'),
          responseText: text(sampleText, 'ASR recognized text'),
          subsessionTargetsCount: num(
            17,
            'Number of target characters in sub-session',
          ),
          subsessionFluency: num(1.54, 'Fluency score for the sub-session'),
        },
      },
    }),
    ApiResponse({
      status: 500,
      description: 'Error while processing or storing learner profile data',
      schema: {
        type: 'object',
        properties: {
          status: text('error'),
          msg: text('Server error - error message'),
        },
      },
    }),
    ApiForbiddenResponse({ description: 'Forbidden.' }),
    ApiOperation({
      summary: `Update learner profile for ${languageName} language`,
      description: `Processes audio input through ASR (Automatic Speech Recognition) for ${languageName} language, evaluates pronunciation accuracy, calculates character-level scores, and stores the results in the learner profile. Supports both online and offline processing modes.`,
    }),
  );
}
