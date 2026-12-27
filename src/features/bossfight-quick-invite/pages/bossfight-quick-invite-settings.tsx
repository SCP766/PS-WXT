import { useEffect, useState } from "react";
import { PSHeaderBar } from "@/src/components/header-bar";
import { PSButton } from "@/src/components/button";
import { PSIconButton } from "@/src/components/icon-button";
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
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { bossfightStorage } from "../utility/bossfight_storage";
import { sanitizeUserHtml } from "../utility/sanitize_user_html";
import type { SavedUser } from "@/src/types/saved-user";

export const BossfightQuickInviteSettingsPage = () => {
  const [savedUsers, setSavedUsers] = useState<SavedUser[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async (): Promise<void> => {
    const users = await bossfightStorage.getSavedUsers();
    setSavedUsers([
      ...users.filter((user) => user.favourite),
      ...users.filter((user) => !user.favourite),
    ]);
  };

  const handleDeleteClick = (id: string): void => {
    setUserToDelete(id);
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
        <span className="font-bold">Retired: the game now has Guest Lists for this.</span>
        <span className="italic">
          The players you saved are kept here. To invite them, add their IDs to
          a Guest List in the game, under Boss Fights.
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
            <PSTableHead className="w-[30%]">Player ID</PSTableHead>
            <PSTableHead className="w-[20%]">Action</PSTableHead>
          </PSTableHeader>
          <PSTableBody>
            {savedUsers.length === 0 ? (
              <PSTableRow>
                <PSTableCell colSpan={3}>
                  <span className="italic text-center block">
                    No saved users yet.
                  </span>
                </PSTableCell>
              </PSTableRow>
            ) : (
              savedUsers.map((user) => (
                <PSTableRow key={user.id}>
                  <PSTableCell>
                    <span
                      className="bossfight-username"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeUserHtml(user.html),
                      }}
                    />
                  </PSTableCell>
                  <PSTableCell>{user.id}</PSTableCell>
                  <PSTableCell>
                    <div className="flex flex-row gap-[12px] justify-center">
                      <PSIconButton
                        icon={faTrash}
                        label="Remove player"
                        onClick={() => handleDeleteClick(user.id)}
                      />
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