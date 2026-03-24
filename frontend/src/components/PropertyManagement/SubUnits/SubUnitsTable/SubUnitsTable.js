import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Menu,
  MenuItem,
  Button,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ConfirmationDialog from "../../../ConfirmationDialog";
import { useUnits } from "../../../../Contexts/UnitsContext";
import AddSubUnit from "../AddSubUnit/AddSubUnit";
import EditSubUnit from "../EditeSubUnit/EditeSubUnit";

const SubUnitTable = ({ unitId, floorNumber, subUnits, fetchSubUnits }) => {
  const { state, dispatch, deleteSubUnit } = useUnits();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedSubUnit, setSelectedSubUnit] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const handleMenuOpen = (event, subUnit) => {
    setAnchorEl(event.currentTarget);
    setSelectedSubUnit(subUnit);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteClick = () => {
    setConfirmOpen(true);
    handleMenuClose();
  };
  const handleConfirmDelete = async () => {
    setConfirmOpen(false);
    if (!selectedSubUnit) return;

    try {
      await deleteSubUnit(selectedSubUnit.id);
      // استدعاء fetchSubUnits بعد الحذف لتحديث الجدول
      fetchSubUnits(unitId);
    } catch (error) {
      console.error(
        "❌ Error deleting sub-unit:",
        error.response?.data || error.message
      );

      let errorMessage = "❌ Failed to delete sub-unit.";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const handleEdit = () => {
    dispatch({ type: "SET_SELECTED_SUBUNIT", payload: selectedSubUnit });
    dispatch({ type: "TOGGLE_EDIT_SUBUNIT_DIALOG", payload: true });
    handleMenuClose();
  };

  return (
    <>
      <AddSubUnit
        open={addDialogOpen}
        onClose={() => setAddDialogOpen(false)}
        unitId={unitId}
        fetchSubUnits={() => fetchSubUnits(unitId)}
        floorNumber={floorNumber}
      />
      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Sub-Unit Number</TableCell>
              <TableCell>Size</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {Array.isArray(subUnits) && subUnits.length > 0 ? (
              subUnits.map((subUnit) =>
                subUnit && subUnit.id ? (
                  <TableRow key={subUnit.id}>
                    <TableCell>{subUnit.id}</TableCell>
                    <TableCell>{subUnit.subUnitNumber}</TableCell>
                    <TableCell>{subUnit.size} m²</TableCell>
                    <TableCell>{subUnit.status}</TableCell>
                    <TableCell>
                      <IconButton
                        onClick={(event) => handleMenuOpen(event, subUnit)}
                      >
                        <MoreVertIcon />
                      </IconButton>
                      <Menu
                        anchorEl={anchorEl}
                        open={Boolean(anchorEl)}
                        onClose={handleMenuClose}
                      >
                        <MenuItem
                          onClick={() => {
                            dispatch({
                              type: "SET_SELECTED_UNIT",
                              payload: subUnit,
                            });
                            dispatch({
                              type: "TOGGLE_DETAILS_DIALOG",
                              payload: true,
                            });
                            handleMenuClose();
                          }}
                        >
                          <VisibilityIcon sx={{ mr: 1 }} /> View
                        </MenuItem>
                        <MenuItem onClick={handleEdit}>
                          <EditIcon sx={{ mr: 1 }} /> Edit
                        </MenuItem>
                        <MenuItem onClick={handleDeleteClick}>
                          <DeleteIcon sx={{ mr: 1 }} /> Delete
                        </MenuItem>
                      </Menu>
                    </TableCell>
                  </TableRow>
                ) : (
                  <TableRow key={Math.random()}>
                    <TableCell colSpan={5}>
                      Sub-unit data is missing or incomplete.
                    </TableCell>
                  </TableRow>
                )
              )
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No sub-units available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <ConfirmationDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleConfirmDelete}
          title="Confirm Deletion"
          message={`Are you sure you want to delete sub-unit `}
          highlightText={`${selectedSubUnit?.subUnitNumber}`}
        />

        {state.selectedSubUnit && (
          <EditSubUnit
            open={state.editSubUnitDialogOpen}
            onClose={() =>
              dispatch({ type: "TOGGLE_EDIT_SUBUNIT_DIALOG", payload: false })
            }
            subUnit={state.selectedSubUnit}
            unitId={unitId}
            
          />
        )}
      </TableContainer>
    </>
  );
};

export default SubUnitTable;
