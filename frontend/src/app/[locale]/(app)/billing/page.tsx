'use client';

import { useTranslations, useFormatter } from 'next-intl';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button,
} from '@mui/material';
import ReceiptIcon from '@mui/icons-material/ReceiptLong';
import PageHeader from '@/components/common/PageHeader';
import DemoBanner from '@/components/common/DemoBanner';
import StatusChip from '@/components/common/StatusChip';
import LtrText from '@/components/common/LtrText';

const ROWS = [
  { invoice: 'INV-2606-0421', patient: 'Ahmad Zahir', total: 2400, paid: 2400, status: 'paid', method: 'Cash' },
  { invoice: 'INV-2606-0422', patient: 'Fatima Noor', total: 1800, paid: 800, status: 'partiallyPaid', method: 'Card' },
  { invoice: 'INV-2606-0423', patient: 'Omar Stanikzai', total: 5200, paid: 0, status: 'pending', method: '—' },
];

export default function BillingPage() {
  const t = useTranslations('billing');
  const c = useTranslations('common');
  const f = useFormatter();
  const afn = (n: number) => `${f.number(n)} AFN`;

  return (
    <Box>
      <PageHeader title={t('title')} actionLabel={t('newInvoice')} actionIcon={<ReceiptIcon />} />
      <DemoBanner />
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('invoice')}</TableCell>
                <TableCell>{c('patient')}</TableCell>
                <TableCell>{t('amount')}</TableCell>
                <TableCell>{t('paid')}</TableCell>
                <TableCell>{t('balance')}</TableCell>
                <TableCell>{t('method')}</TableCell>
                <TableCell>{c('status')}</TableCell>
                <TableCell align="right">{c('actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i} hover>
                  <TableCell><LtrText>{r.invoice}</LtrText></TableCell>
                  <TableCell>{r.patient}</TableCell>
                  <TableCell><LtrText>{afn(r.total)}</LtrText></TableCell>
                  <TableCell><LtrText>{afn(r.paid)}</LtrText></TableCell>
                  <TableCell><LtrText>{afn(r.total - r.paid)}</LtrText></TableCell>
                  <TableCell><LtrText>{r.method}</LtrText></TableCell>
                  <TableCell><StatusChip status={r.status} /></TableCell>
                  <TableCell align="right">
                    {r.status !== 'paid' && (
                      <Button size="small" variant="contained">{t('takePayment')}</Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}
