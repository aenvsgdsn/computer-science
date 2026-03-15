

## Analysis

After reviewing all relevant files, the implementation is already in place:

1. **Teacher certificate upload** (`CertificateRequests.tsx`): File upload input, storage upload to `certificates` bucket, URL saved to `certificate_file_url` -- all working.
2. **Student download** (`AwardsSection.tsx`): "Download Certificate" button shows when `certificate_file_url` exists, "Save as PDF" for HTML version, "Preview" for HTML preview -- all working.
3. **Attendance** (`StudentAttendance.tsx`): Mark Present button, session listing, deep-linking via `?tab=attendance` -- all working.
4. **Storage bucket & policies**: `certificates` bucket is public, teachers can upload, public can read -- all set.

### One Issue to Fix

The `<a download>` attribute on the "Download Certificate" button won't trigger a download for cross-origin storage URLs (browser security restriction). It will just open in a new tab. This needs to be changed to fetch the file as a blob and trigger a programmatic download.

### Plan

1. **Fix certificate download** in `AwardsSection.tsx`:
   - Replace the `<a download>` link with a button that fetches the file URL as a blob and triggers `URL.createObjectURL` + programmatic download via a temporary anchor element
   - This ensures the file actually downloads rather than just opening in a new tab

2. **No other changes needed** -- the teacher upload flow, student preview, attendance marking, and tab deep-linking are all correctly implemented. The user should test end-to-end by:
   - Logging in as student → Awards tab → Request Approval
   - Logging in as teacher → Certificates tab → Attach file → Approve & Send
   - Logging in as student → Awards tab → Download Certificate + Preview + Save as PDF

### Technical Detail

Replace the `<a>` download link (lines 266-270 in AwardsSection.tsx) with a `<Button>` that calls:
```typescript
const handleDownloadFile = async (url: string, certType: string) => {
  const response = await fetch(url);
  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = `${certType}-certificate.${url.split('.').pop()}`;
  a.click();
  URL.revokeObjectURL(blobUrl);
};
```

