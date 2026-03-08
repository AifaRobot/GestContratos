import { toast } from "react-toastify";

const useStatusToggle = (setItems, updateFn, field, successMsg) =>
  (id, currentStatus) => {
    const newValue = !currentStatus;
    updateFn(id, { [field]: newValue })
      .then(() => {
        toast.success(successMsg);
        setItems(prev => prev.map(item =>
          item.id === id ? { ...item, [field]: newValue } : item
        ));
      })
      .catch(() => {});
  };

export default useStatusToggle;
