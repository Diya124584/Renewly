export function downloadReminder(sub) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(sub.nextDate ?? '')) return; // nothing valid to put in a calendar
  const day = sub.nextDate.replaceAll('-', '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Renewly//EN', 'BEGIN:VEVENT',
    `UID:${sub._id}@renewly`, `DTSTAMP:${day}T000000Z`, `DTSTART;VALUE=DATE:${day}`,
    `SUMMARY:${sub.name} charges ${sub.currency} ${sub.price}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Cancel if unwanted', `TRIGGER:-P${sub.remindDays}D`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
  link.download = `${sub.name}.ics`;
  link.click();
  URL.revokeObjectURL(link.href);
}