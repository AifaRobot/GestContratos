import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { FaBan, FaCheck } from "react-icons/fa";
import IconButton from "../../components/IconButton";
import { Tbody, Td, Th, Thead, Tr } from "../../components/TableComponents";
import TablePage from "../../components/TablePage";
import useFetchPage from "../../hooks/useFetchPage";
import useStatusToggle from "../../hooks/useStatusToggle";
import { getUsers, updateUser } from "../../services/userService";
import { formatDate } from "../../utils/formatDate";

function Users() {
  const { t } = useTranslation();
  const { data: users, setData: setUsers, isLoading, currentPage, setCurrentPage, totalPages } =
    useFetchPage((page) => getUsers({ page, limit: 5 }), "users");

  useEffect(() => { document.title = t("users"); }, []);

  const toggleBanStatus = useStatusToggle(setUsers, updateUser, "isBanned", t("userUpdateSuccess"));

  return (
    <TablePage
      title={t("users")}
      isLoading={isLoading}
      currentPage={currentPage}
      totalPages={totalPages}
      setCurrentPage={setCurrentPage}
    >
      <Thead>
        <Tr>
          <Th>{t("username")}</Th>
          <Th>{t("email")}</Th>
          <Th>{t("createdAt")}</Th>
          <Th>{t("updatedAt")}</Th>
          <Th>{t("banned")}</Th>
          <Th>{t("actions")}</Th>
        </Tr>
      </Thead>
      <Tbody>
        {users.map((user, key) => (
          <Tr key={key}>
            <Td>{user.username}</Td>
            <Td>{user.email}</Td>
            <Td>{formatDate(user.createdAt)}</Td>
            <Td>{formatDate(user.updatedAt)}</Td>
            <Td className="text-center">{user.isBanned ? t("yes") : t("no")}</Td>
            <Td className="text-center">
              {user.isBanned ? (
                <IconButton color="green" onClick={() => toggleBanStatus(user.id, user.isBanned)} aria-label="Unban user">
                  <FaCheck />
                </IconButton>
              ) : (
                <IconButton color="red" onClick={() => toggleBanStatus(user.id, user.isBanned)} aria-label="Ban user">
                  <FaBan />
                </IconButton>
              )}
            </Td>
          </Tr>
        ))}
      </Tbody>
    </TablePage>
  );
}

export default Users;
