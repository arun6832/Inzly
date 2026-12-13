import { NextResponse } from 'next/server';
import { Client } from '@notionhq/client';
import { verifyUserToken } from '@/lib/server/firebase-admin';
import {
  extractNotionBearerToken,
  getNotionSyncAllowedUids,
  isNotionSyncUidAllowed,
  notionTestCaseBatchSchema,
  type NotionTestCase,
} from '@/lib/server/notion-sync';

// Initialize Notion client
const notion = new Client({ auth: process.env.NOTION_API_KEY });
const databaseId = process.env.NOTION_DATABASE_ID;

export async function POST(request: Request) {
  const allowedUids = getNotionSyncAllowedUids();
  if (!allowedUids.length || !process.env.NOTION_API_KEY || !databaseId) {
    return NextResponse.json(
      { error: 'Notion sync is not configured.' },
      { status: 503 }
    );
  }

  const token = extractNotionBearerToken(request.headers.get('authorization'));
  if (!token) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let uid: string;
  try {
    uid = (await verifyUserToken(token)).uid;
  } catch {
    return NextResponse.json({ error: 'Invalid or expired session token.' }, { status: 401 });
  }

  if (!isNotionSyncUidAllowed(uid, allowedUids)) {
    return NextResponse.json({ error: 'Not authorized to sync test cases.' }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 });
  }

  const parsed = notionTestCaseBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid test case payload.' }, { status: 400 });
  }

  try {

    let createdCount = 0;
    let updatedCount = 0;
    const errors: Array<{ title: string; error: string }> = [];

    for (const testCase of parsed.data.testCases) {
      try {
        // Query if test case exists by title
        const existingPages = await notion.databases.query({
          database_id: databaseId,
          filter: {
            property: 'Test Name',
            title: {
              equals: testCase.title,
            },
          },
        });

        // Map properties
        const properties = buildNotionProperties(testCase);

        if (existingPages.results.length > 0) {
          const pageId = existingPages.results[0].id;
          const updateProperties: Parameters<typeof notion.pages.update>[0]["properties"] = properties;
          await notion.pages.update({
            page_id: pageId,
            properties: updateProperties,
          });
          updatedCount++;
        } else {
          const createProperties: Parameters<typeof notion.pages.create>[0]["properties"] = properties;
          await notion.pages.create({
            parent: { database_id: databaseId },
            properties: createProperties,
          });
          createdCount++;
        }
      } catch (err: unknown) {
        console.error(`Error processing testcase "${testCase.title}":`, err);
        errors.push({ title: testCase.title, error: 'Failed to sync this test case.' });
      }
    }

    return NextResponse.json({
      message: 'Sync complete',
      created: createdCount,
      updated: updatedCount,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: unknown) {
    console.error('Error parsing request:', error);
    return NextResponse.json(
      { error: 'Internal server error while syncing test cases.' },
      { status: 500 }
    );
  }
}

// Helper to map JSON to Notion properties
function buildNotionProperties(testCase: NotionTestCase) {
  return {
    'Test Name': {
      title: [
        {
          text: {
            content: testCase.title || 'Untitled Test Case',
          },
        },
      ],
    },
    'Test Type': {
      select: {
        name: testCase.feature || 'Functional',
      },
    },
    'Environment': {
      select: {
        name: 'Staging',
      },
    },
    'Build Version': {
      rich_text: [
        {
          text: {
            content: testCase.steps ? 'v1.0.0 (With Steps)' : 'v1.0.0',
          },
        },
      ],
    },
    'Status': {
      status: {
        name: 'Not started',
      },
    },
    'Description': {
      rich_text: [
        {
          text: {
            content: testCase.description || '',
          },
        },
      ],
    },
    'Priority': {
      select: {
        name: testCase.priority || 'Medium',
      },
    },
    'Last Run Date': {
      date: {
        start: new Date().toISOString(),
      },
    },
  };
}
