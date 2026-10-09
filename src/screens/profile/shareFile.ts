function download(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

const isUserCancellation = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError';

export async function shareOrDownload(file: File): Promise<void> {
  if (!navigator.canShare?.({ files: [file] })) {
    download(file);
    return;
  }
  try {
    await navigator.share({ files: [file], title: file.name });
  } catch (error) {
    if (!isUserCancellation(error)) download(file);
  }
}
