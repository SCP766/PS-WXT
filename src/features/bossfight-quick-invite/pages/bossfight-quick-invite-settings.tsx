import { useEffect, useState } from "react";
import { PSHeaderBar } from "@/src/components/header-bar";
import { PSButton } from "@/src/components/button";
import {
  PSTable,
  PSTableBody,
  PSTableCell,
  PSTableHead,
  PSTableHeader,
  PSTableRow,
} from "@/src/components/table";
import {
  PSDialog,
  PSDialogContent,
  PSDialogDescription,
  PSDialogFooter,
  PSDialogHeader,
  PSDialogTitle,
} from "@/src/components/dialog";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash,
  faStar,
  faArrowUp,
  faArrowDown,
} from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";
import { bossfightStorage } from "../utility/bossfight_storage";
import { SavedUser } from "@/src/types/saved-user";

export const BossfightQuickInviteSettingsPage = () => {
  const [savedUsers, setSavedUsers] = useState<SavedUser[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async (): Promise<void> => {
    const users = await bossfightStorage.getSavedUsers();
    setSavedUsers(users);
  };

  const handleDeleteClick = (index: number): void => {
    setUserToDelete(index);
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async (): Promise<void> => {
    if (userToDelete === null) return;
    await bossfightStorage.removeUser(userToDelete);
    setShowDeleteConfirm(false);
    setUserToDelete(null);
    await loadUsers();
  };

  const handleDeleteCancel = (): void => {
    setShowDeleteConfirm(false);
    setUserToDelete(null);
  };

  const handleClearConfirm = async (): Promise<void> => {
    await bossfightStorage.setSavedUsers([]);
    setShowClearConfirm(false);
    await loadUsers();
  };

  const handleToggleFavourite = async (index: number): Promise<void> => {
    await bossfightStorage.toggleFavourite(index);
    await loadUsers();
  };

  const handleMoveUp = async (index: number): Promise<void> => {
    if (index === 0) return;
    await bossfightStorage.reorderUser(index, index - 1);
    await loadUsers();
  };

  const handleMoveDown = async (index: number): Promise<void> => {
    if (index === savedUsers.length - 1) return;
    await bossfightStorage.reorderUser(index, index + 1);
    await loadUsers();
  };

  return (
    <div className="p-[0_12px_0_12px] h-full flex flex-col">
     <style>{`
       .username {
            display: inline-flex !important;
            align-items: center !important;
            flex-wrap: wrap !important;
            gap: 2px !important;
        }
        .nameStars {
            display: grid !important;
            margin-left: 4px !important;
            grid-gap: 1px !important;
            grid-template-columns: repeat(3, 1fr) !important;
            position: relative !important;
        }
        .nameStars img {
            width: 8px !important;
            height: 8px !important;
        }
        .nameStars.sl7,
        .nameStars.sl8 {
            grid-template-columns: repeat(4, 1fr) !important;
        }
        .nameStars.sl9,
        .nameStars.sl10 {
            grid-template-columns: repeat(5, 1fr) !important;
        }
        .imageName {
            height: 15px !important;
            width: auto !important;
            vertical-align: middle !important;
        }
        `}
    </style>

      <PSHeaderBar className="mb-[8px]">Bossfight Invite Manager</PSHeaderBar>
      <div className="flex flex-col pl-[8px] mb-[8px]">
        <span className="font-bold">Manage your saved boss invite users.</span>
        <span className="italic">
          Users are saved when using the Save & Invite button on boss.php.
          Favourites are shown at the top of the list.
        </span>
      </div>
      <PSHeaderBar className="mb-[8px] mt-[8px]">Saved Users</PSHeaderBar>
      <div className="flex flex-row justify-end mb-[8px]">
        <PSButton
          onClick={() => setShowClearConfirm(true)}
          disabled={savedUsers.length === 0}
        >
          Clear All
        </PSButton>
      </div>
      <div className="flex flex-wrap gap-4 overflow-y-auto min-h-0">
        <PSTable>
          <PSTableHeader className="sticky top-0 z-10 bg-[#676550]">
            <PSTableHead className="w-[50%]">Username</PSTableHead>
            <PSTableHead className="w-[10%]">Fav</PSTableHead>
            <PSTableHead className="w-[20%]">Order</PSTableHead>
            <PSTableHead className="w-[20%]">Action</PSTableHead>
          </PSTableHeader>
          <PSTableBody>
            {savedUsers.length === 0 ? (
              <PSTableRow>
                <PSTableCell colSpan={4}>
                  <span className="italic text-center block">
                    No saved users yet.
                  </span>
                </PSTableCell>
              </PSTableRow>
            ) : (
              savedUsers.map((user, index) => (
                <PSTableRow key={user.id}>
                  <PSTableCell>
                    <span 
                    className="bossfight-username"
                    dangerouslySetInnerHTML={{ __html: user.html }} />
                  </PSTableCell>
                  <PSTableCell>
                    <span
                      className="cursor-pointer"
                      style={{ color: user.favourite ? "gold" : "#96926f" }}
                      onClick={() => handleToggleFavourite(index)}
                    >
                      <FontAwesomeIcon
                        icon={user.favourite ? faStar : faStarRegular}
                      />
                    </span>
                  </PSTableCell>
                  <PSTableCell>
                    <div className="flex flex-row gap-[8px] justify-center">
                      <span
                        className={`cursor-pointer text-[#96926f] ${index === 0 ? "opacity-30 pointer-events-none" : ""}`}
                        onClick={() => handleMoveUp(index)}
                      >
                        <FontAwesomeIcon icon={faArrowUp} />
                      </span>
                      <span
                        className={`cursor-pointer text-[#96926f] ${index === savedUsers.length - 1 ? "opacity-30 pointer-events-none" : ""}`}
                        onClick={() => handleMoveDown(index)}
                      >
                        <FontAwesomeIcon icon={faArrowDown} />
                      </span>
                    </div>
                  </PSTableCell>
                  <PSTableCell>
                    <div className="flex flex-row gap-[12px] justify-center">
                      <span
                        className="cursor-pointer text-[#96926f]"
                        onClick={() => handleDeleteClick(index)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </span>
                    </div>
                  </PSTableCell>
                </PSTableRow>
              ))
            )}
          </PSTableBody>
        </PSTable>
      </div>

      <PSDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <PSDialogContent className="p-6">
          <PSDialogHeader className="mb-4">
            <PSDialogTitle>Confirm Deletion</PSDialogTitle>
            <PSDialogDescription>
              Are you sure you want to remove this user? This cannot be undone.
            </PSDialogDescription>
          </PSDialogHeader>
          <PSDialogFooter className="mt-6">
            <div className="flex flex-row gap-[12px]">
              <PSButton type="button" onClick={handleDeleteCancel}>
                Cancel
              </PSButton>
              <PSButton type="button" onClick={handleDeleteConfirm}>
                Delete
              </PSButton>
            </div>
          </PSDialogFooter>
        </PSDialogContent>
      </PSDialog>

      <PSDialog open={showClearConfirm} onOpenChange={setShowClearConfirm}>
        <PSDialogContent className="p-6">
          <PSDialogHeader className="mb-4">
            <PSDialogTitle>Clear All Users</PSDialogTitle>
            <PSDialogDescription>
              Are you sure you want to remove all saved users? This cannot be
              undone.
            </PSDialogDescription>
          </PSDialogHeader>
          <PSDialogFooter className="mt-6">
            <div className="flex flex-row gap-[12px]">
              <PSButton type="button" onClick={() => setShowClearConfirm(false)}>
                Cancel
              </PSButton>
              <PSButton type="button" onClick={handleClearConfirm}>
                Clear All
              </PSButton>
            </div>
          </PSDialogFooter>
        </PSDialogContent>
      </PSDialog>
    </div>
  );
};