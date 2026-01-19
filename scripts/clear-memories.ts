#!/usr/bin/env bun

/**
 * Clear Memories Script for EverMemOS
 *
 * Deletes all memories from EverMemOS and cleans up progress files.
 *
 * Usage:
 *   bun run clear-memories
 *   bun run clear-memories --dry-run
 */

import { parseArgs } from 'util';
import { existsSync, readdirSync, unlinkSync } from 'fs';
import { resolve, basename } from 'path';

// ============================================================================
// Types
// ============================================================================

interface CliArgs {
  apiUrl: string;
  userId: string;
  dryRun: boolean;
  keepProgress: boolean;
}

interface DeleteResponse {
  status: string;
  message: string;
  result?: {
    filters: string[];
    count: number;
  };
}

// ============================================================================
// CLI Argument Parsing
// ============================================================================

function parseCliArgs(): CliArgs | null {
  try {
    const { values } = parseArgs({
      options: {
        'api-url': { type: 'string', default: 'http://localhost:8001' },
        'user-id': { type: 'string', default: 'asoiaf_narrator' },
        'dry-run': { type: 'boolean', default: false },
        'keep-progress': { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
      strict: true,
      allowPositionals: false,
    });

    if (values.help) {
      printHelp();
      return null;
    }

    return {
      apiUrl: values['api-url'] as string,
      userId: values['user-id'] as string,
      dryRun: values['dry-run'] as boolean,
      keepProgress: values['keep-progress'] as boolean,
    };
  } catch (error) {
    console.error('Error parsing arguments:', error instanceof Error ? error.message : String(error));
    console.error('');
    printHelp();
    process.exit(1);
  }
}

function printHelp(): void {
  console.log(`
Clear Memories Script for EverMemOS

Deletes all memories from EverMemOS and cleans up progress files.

Usage:
  bun run clear-memories [options]

Options:
  --api-url <url>     EverMemOS API URL (default: http://localhost:8001)
  --user-id <id>      User ID to delete memories for (default: asoiaf_narrator)
  --dry-run           Show what would be deleted without actually deleting
  --keep-progress     Keep progress files, only delete memories from EverMemOS
  --help              Show this help message

Examples:
  bun run clear-memories
  bun run clear-memories --dry-run
  bun run clear-memories --user-id asoiaf_narrator
  bun run clear-memories --keep-progress
`);
}

// ============================================================================
// Progress File Cleanup
// ============================================================================

function findProgressFiles(): string[] {
  const cwd = process.cwd();
  const files: string[] = [];

  try {
    const entries = readdirSync(cwd);
    for (const entry of entries) {
      if (entry.startsWith('.novel-progress-') && entry.endsWith('.json')) {
        files.push(resolve(cwd, entry));
      }
    }
  } catch (error) {
    console.error('Error reading directory:', error);
  }

  return files;
}

function deleteProgressFiles(files: string[], dryRun: boolean): number {
  let deleted = 0;

  for (const file of files) {
    if (dryRun) {
      console.log(`  Would delete: ${basename(file)}`);
      deleted++;
    } else {
      try {
        unlinkSync(file);
        console.log(`  Deleted: ${basename(file)}`);
        deleted++;
      } catch (error) {
        console.error(`  Failed to delete ${basename(file)}:`, error);
      }
    }
  }

  return deleted;
}

// ============================================================================
// EverMemOS API
// ============================================================================

interface DeleteResult {
  success: boolean;
  message: string;
  count: number;
  notFound: boolean;
}

async function deleteMemories(apiUrl: string, userId: string): Promise<DeleteResult> {
  const response = await fetch(`${apiUrl}/api/v1/memories`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId }),
    signal: AbortSignal.timeout(30000), // 30 second timeout
  });

  const data = await response.json() as DeleteResponse;

  // Handle 404 as success (no memories to delete)
  if (response.status === 404) {
    return {
      success: true,
      message: 'No memories found (already clean)',
      count: 0,
      notFound: true,
    };
  }

  if (response.ok && data.status === 'ok') {
    return {
      success: true,
      message: data.message || 'Memories deleted',
      count: data.result?.count || 0,
      notFound: false,
    };
  }

  return {
    success: false,
    message: data.message || `HTTP ${response.status}`,
    count: 0,
    notFound: false,
  };
}

async function checkHealth(apiUrl: string): Promise<boolean> {
  try {
    const response = await fetch(`${apiUrl}/health`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    return data.status === 'healthy';
  } catch (error) {
    return false;
  }
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  const args = parseCliArgs();

  if (!args) {
    return;
  }

  console.log('');
  console.log('═'.repeat(60));
  console.log('🧹 Clear Memories Script');
  console.log('═'.repeat(60));

  if (args.dryRun) {
    console.log('\n⚠️  DRY RUN MODE - No changes will be made\n');
  }

  // Step 1: Check EverMemOS health
  console.log('\n📡 Checking EverMemOS connection...');
  const isHealthy = await checkHealth(args.apiUrl);

  if (!isHealthy) {
    console.log('  ⚠️  EverMemOS is not available at', args.apiUrl);
    console.log('  Skipping memory deletion from EverMemOS.\n');
  } else {
    console.log('  ✓ EverMemOS is healthy\n');

    // Step 2: Delete memories from EverMemOS
    console.log(`📦 Deleting memories for user_id: "${args.userId}"...`);

    if (args.dryRun) {
      console.log(`  Would send DELETE request to ${args.apiUrl}/api/v1/memories`);
      console.log(`  With body: {"user_id": "${args.userId}"}`);
    } else {
      try {
        const result = await deleteMemories(args.apiUrl, args.userId);

        if (result.success) {
          if (result.notFound) {
            console.log(`  ✓ ${result.message}`);
          } else {
            console.log(`  ✓ ${result.message}`);
            console.log(`    Memories deleted: ${result.count}`);
          }
        } else {
          console.log(`  ✗ ${result.message}`);
        }
      } catch (error) {
        console.error('  ✗ Failed to delete memories:', error instanceof Error ? error.message : String(error));
      }
    }
  }

  // Step 3: Clean up progress files
  if (!args.keepProgress) {
    console.log('\n📁 Cleaning up progress files...');
    const progressFiles = findProgressFiles();

    if (progressFiles.length === 0) {
      console.log('  No progress files found.');
    } else {
      console.log(`  Found ${progressFiles.length} progress file(s):`);
      const deleted = deleteProgressFiles(progressFiles, args.dryRun);
      console.log(`  ${args.dryRun ? 'Would delete' : 'Deleted'}: ${deleted} file(s)`);
    }
  } else {
    console.log('\n📁 Keeping progress files (--keep-progress flag set)');
  }

  // Summary
  console.log('\n' + '═'.repeat(60));
  if (args.dryRun) {
    console.log('✅ Dry run complete. Run without --dry-run to apply changes.');
  } else {
    console.log('✅ Cleanup complete!');
  }
  console.log('═'.repeat(60) + '\n');
}

main().catch((error) => {
  console.error('\nUnexpected error:', error);
  process.exit(1);
});
