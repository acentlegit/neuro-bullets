import { Injectable, Logger } from '@nestjs/common'
import axios from 'axios'

type GenerateInput = { title: string; notes: string; transcript: string }

@Injectable()
export class OllamaService {
  private readonly logger = new Logger(OllamaService.name)
  baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434'
  model = process.env.OLLAMA_MODEL || 'llama3.1:8b'

  async generateNeurobullets(input: GenerateInput): Promise<Array<{title:string; contextSummary:string; decision:string; tags:string[]}>> {
    const prompt = `Convert this session into 3-5 learning points in JSON format.

Session: ${input.title}
Notes: ${input.notes || input.transcript}

Return ONLY a JSON array like this:
[{"title":"Key Point 1","contextSummary":"Brief summary","decision":"Main insight","tags":["tag1","tag2"]}]

Keep it simple and short.`

    try {
      this.logger.log(`Generating neurobullets with ${this.model}...`)
      
      const res = await axios.post(this.baseUrl + '/api/generate', {
        model: this.model,
        prompt,
        stream: false,
        options: {
          temperature: 0.3,
          num_predict: 500,
        }
      }, {
        timeout: 60000 // 1 minute timeout
      })

      const text: string = res.data?.response || '[]'
      this.logger.log(`Received response: ${text.substring(0, 200)}...`)
      
      // Try to extract JSON array
      const match = text.match(/\[[\s\S]*\]/)
      const jsonText = match ? match[0] : '[]'
      
      try {
        const parsed = JSON.parse(jsonText)
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.logger.log(`Successfully generated ${parsed.length} neurobullets`)
          return parsed
        }
        this.logger.warn('Parsed result is not a valid array or is empty')
        return this.getFallbackBullets(input)
      } catch (parseError: any) {
        this.logger.error(`JSON parse error: ${parseError?.message || 'Unknown error'}`)
        return this.getFallbackBullets(input)
      }
    } catch (error: any) {
      this.logger.error(`Ollama generation failed: ${error?.message || 'Unknown error'}`)
      return this.getFallbackBullets(input)
    }
  }

  private getFallbackBullets(input: GenerateInput) {
    // Fallback bullets if AI fails
    return [
      {
        title: `Key Insight: ${input.title}`,
        contextSummary: input.notes || input.transcript || 'Session captured successfully.',
        decision: 'Review and expand this session with more details.',
        tags: ['manual-review', 'session', 'learning']
      }
    ]
  }

  async testConnection(): Promise<boolean> {
    try {
      const res = await axios.get(this.baseUrl + '/api/tags', { timeout: 5000 })
      return res.status === 200
    } catch {
      return false
    }
  }

  async getAvailableModels(): Promise<string[]> {
    try {
      const res = await axios.get(this.baseUrl + '/api/tags')
      return res.data.models?.map((m: any) => m.name) || []
    } catch {
      return []
    }
  }
}
