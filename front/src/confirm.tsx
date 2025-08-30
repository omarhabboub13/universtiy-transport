import { memo, useCallback, useState } from "react";
import { AlertTriangle } from "lucide-react";

// Base Modal component (can also be extracted separately if needed)
const Modal = memo(
  ({
    isOpen,
    onClose,

    children,
    className = "",
  }: {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    className?: string;
  }) => {
    if (!isOpen) return null;

    return (
      <div
        className="fixed inset-0 bg-black/50 flex justify-center items-center z-50"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={onClose}
      >
        <div
          className={`bg-white rounded-lg shadow-lg p-6 w-11/12 max-w-md ${className}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* <h2 id="modal-title" className="text-xl font-semibold mb-4">
            {title}
          </h2> */}
          {children}
        </div>
      </div>
    );
  }
);

Modal.displayName = "Modal";

// Generic Delete Confirmation Modal
interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  itemName?: string;
  isDeleting?: boolean;
  confirmButtonText?: string;
  cancelButtonText?: string;
  className?: string;
}
const DeleteConfirmationModal = memo(
  ({
    isOpen,
    onClose,
    onConfirm,
    title = "Confirm Delete",
    message,
    itemName,
    isDeleting = false,
    confirmButtonText = "Delete",
    cancelButtonText = "Cancel",
    className = "",
  }: DeleteConfirmationModalProps) => {
    return (
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        className={className}
        title={title}
      >
        <div className="text-center">
          {/* Warning Icon */}
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-lg font-semibold text-gray-900 mb-2">{title}</h2>

          {/* Message */}
          <div className="text-gray-600 mb-6">
            <p>
              {message}
              {itemName && (
                <>
                  {" "}
                  <strong className="text-gray-900">{itemName}</strong>
                </>
              )}
              ?
            </p>
            <p className="text-sm mt-2 text-gray-500">
              This action cannot be undone.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-3">
            <button
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cancelButtonText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              {isDeleting ? "Deleting..." : confirmButtonText}
            </button>
          </div>
        </div>
      </Modal>
    );
  }
);

DeleteConfirmationModal.displayName = "DeleteConfirmationModal";

export default DeleteConfirmationModal;

// Alternative version with i18n support
interface DeleteConfirmationModalI18nProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  itemName?: string;
  isDeleting?: boolean;
  className?: string;
  t: (key: string, options?: any) => string; // Translation function
}

export const DeleteConfirmationModalI18n = memo(
  ({
    isOpen,
    onClose,
    onConfirm,
    itemName,
    isDeleting = false,
    className = "",
    t,
  }: DeleteConfirmationModalI18nProps) => {
    return (
      <DeleteConfirmationModal
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={onConfirm}
        title={t("Confirm Delete")}
        message={t("Are you sure you want to delete")}
        itemName={itemName}
        isDeleting={isDeleting}
        confirmButtonText={t("Delete")}
        cancelButtonText={t("Cancel")}
        className={className}
      />
    );
  }
);

DeleteConfirmationModalI18n.displayName = "DeleteConfirmationModalI18n";

// Hook for managing delete confirmation state
export const useDeleteConfirmation = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [onConfirmCallback, setOnConfirmCallback] = useState<
    (() => void) | null
  >(null);

  const openModal = useCallback((item: any, onConfirm: () => void) => {
    setItemToDelete(item);
    setOnConfirmCallback(() => onConfirm);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setItemToDelete(null);
    setOnConfirmCallback(null);
  }, []);

  const handleConfirm = useCallback(() => {
    if (onConfirmCallback) {
      onConfirmCallback();
    }
  }, [onConfirmCallback]);

  return {
    isOpen,
    itemToDelete,
    openModal,
    closeModal,
    handleConfirm,
  };
};

// Usage examples:

/*
// Basic usage without i18n
import DeleteConfirmationModal from './components/DeleteConfirmationModal';

const MyComponent = () => {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const deleteUserMutation = useDeleteUser();

  const handleDeleteUser = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    deleteUserMutation.mutate(userToDelete.id, {
      onSuccess: () => {
        setShowDeleteModal(false);
        setUserToDelete(null);
      }
    });
  };

  return (
    <>
      <button onClick={() => handleDeleteUser(user)}>Delete User</button>
      
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        message="Are you sure you want to delete user"
        itemName={userToDelete?.name}
        isDeleting={deleteUserMutation.isPending}
      />
    </>
  );
};

// Usage with i18n
import { DeleteConfirmationModalI18n } from './components/DeleteConfirmationModal';
import { useTranslation } from 'react-i18next';

const MyI18nComponent = () => {
  const { t } = useTranslation();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  return (
    <DeleteConfirmationModalI18n
      isOpen={showDeleteModal}
      onClose={() => setShowDeleteModal(false)}
      onConfirm={handleConfirmDelete}
      itemName={itemToDelete?.name}
      isDeleting={deleteItemMutation.isPending}
      t={t}
    />
  );
};

// Usage with custom hook
import DeleteConfirmationModal, { useDeleteConfirmation } from './components/DeleteConfirmationModal';

const MyComponentWithHook = () => {
  const deleteConfirmation = useDeleteConfirmation();
  const deleteItemMutation = useDeleteItem();

  const handleDeleteItem = (item) => {
    deleteConfirmation.openModal(item, () => {
      deleteItemMutation.mutate(item.id, {
        onSuccess: () => {
          deleteConfirmation.closeModal();
        }
      });
    });
  };

  return (
    <>
      <button onClick={() => handleDeleteItem(item)}>Delete</button>
      
      <DeleteConfirmationModal
        isOpen={deleteConfirmation.isOpen}
        onClose={deleteConfirmation.closeModal}
        onConfirm={deleteConfirmation.handleConfirm}
        message="Are you sure you want to delete"
        itemName={deleteConfirmation.itemToDelete?.name}
        isDeleting={deleteItemMutation.isPending}
      />
    </>
  );
};
*/
