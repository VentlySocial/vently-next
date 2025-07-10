"use client";

import { useTransition } from 'react';
import { AdLandingPageDTO } from '@/dal/dto/ad-landing-page.dto';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { deleteLanding } from '../_actions/landings-actions';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface LandingsTableProps {
  landings: AdLandingPageDTO[];
}

export default function LandingsTable({ landings }: LandingsTableProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-left">Keyword</TableHead>
            <TableHead className="text-left">Path</TableHead>
            <TableHead className="text-left">Title</TableHead>
            <TableHead className="text-left">Description</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {landings.map((landing) => (
            <TableRow key={landing.id}>
              <TableCell className="whitespace-nowrap">{landing.keyword}</TableCell>
              <TableCell className="whitespace-nowrap">{landing.path}</TableCell>
              <TableCell className="whitespace-nowrap">{landing.title}</TableCell>
              <TableCell className="whitespace-nowrap max-w-xs truncate">{landing.description}</TableCell>
              <TableCell className="text-center">
                <Button
                  variant="destructive"
                  size="icon"
                  disabled={isPending}
                  onClick={() => startTransition(() => deleteLanding(landing.id!))}
                  aria-label="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
} 