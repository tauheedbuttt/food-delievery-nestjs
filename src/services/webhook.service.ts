import { Injectable } from "@nestjs/common"
import type { Repository } from "typeorm"
import type { Webhook, WebhookEvent } from "../entities/webhook.entity"

@Injectable()
export class WebhookService {
  private webhookRepository: Repository<Webhook>

  constructor(webhookRepository: Repository<Webhook>) {
    this.webhookRepository = webhookRepository
  }

  async triggerWebhook(event: WebhookEvent, payload: any): Promise<void> {
    const webhooks = await this.webhookRepository.find({
      where: { isActive: true },
    })

    for (const webhook of webhooks) {
      if (webhook.events.includes(event)) {
        try {
          // Would make HTTP request to webhook URL here
          console.log(`[WEBHOOK] Triggering ${webhook.url} for event ${event}`)

          webhook.lastTriggeredAt = new Date()
          webhook.failureCount = 0
          await this.webhookRepository.save(webhook)
        } catch (error) {
          webhook.failureCount++
          if (webhook.failureCount >= 5) {
            webhook.isActive = false
          }
          await this.webhookRepository.save(webhook)
        }
      }
    }
  }
}
