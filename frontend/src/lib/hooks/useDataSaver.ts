import { showAlert, showSuccessAlert } from 'lib/errorHandling';

const useDataSaver = (
  subject: string,
  data: Record<string, string> | string
) => {
  const copyToClipboard = () => {
    if (navigator.clipboard) {
      const str =
        typeof data === 'string'
          ? String(data)
          : JSON.stringify(data, null, '\t');
      navigator.clipboard.writeText(str);
      showSuccessAlert({
        id: subject,
        title: '',
        message: '已复制到剪贴板',
      });
    } else {
      showAlert('warning', {
        id: subject,
        title: '警告',
        message: '当前连接未启用 HTTPS，无法使用剪贴板。',
      });
    }
  };
  const saveFile = () => {
    const blob = new Blob([data as BlobPart], { type: 'text/json' });
    const elem = window.document.createElement('a');
    elem.href = window.URL.createObjectURL(blob);
    elem.download = subject;
    document.body.appendChild(elem);
    elem.click();
    document.body.removeChild(elem);
  };

  return { copyToClipboard, saveFile };
};

export default useDataSaver;
