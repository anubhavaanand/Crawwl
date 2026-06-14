import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { scrapeQueue, crawlQueue, dlq } from '@crawwl/core';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/v1/admin/queues');

createBullBoard({
  queues: [
    new BullMQAdapter(scrapeQueue),
    new BullMQAdapter(crawlQueue),
    new BullMQAdapter(dlq),
  ],
  serverAdapter: serverAdapter,
});

export const adminRouter = serverAdapter.getRouter();
