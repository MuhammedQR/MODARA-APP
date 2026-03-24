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
  Collapse,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ConfirmationDialog from "../../ConfirmationDialog";
import { useUnits } from "../../../Contexts/UnitsContext";
import EditUnit from "./EditUnit";
import SubUnitTable from "../SubUnits/SubUnitsTable/SubUnitsTable";

const UnitsTable = () => {
  const { state, dispatch, deleteUnit, fetchSubUnits } = useUnits();
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleMenuOpen = (event, unit) => {
    setAnchorEl(event.currentTarget);
    setSelectedUnit(unit);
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
    if (!selectedUnit) return;

    try {
      await deleteUnit(selectedUnit.id);
    } catch (error) {
      console.error(
        "❌ Error deleting unit:",
        error.response?.data || error.message
      );

      let errorMessage = "❌ Failed to delete unit.";
      dispatch({ type: "SET_ERROR", payload: errorMessage });
    }
  };

  const handleExpandUnit = (unitId) => {
    if (state.expandedUnit === unitId) {
      dispatch({ type: "TOGGLE_EXPANDED_UNIT", payload: null });
    } else {
      dispatch({ type: "TOGGLE_EXPANDED_UNIT", payload: unitId });
      fetchSubUnits(unitId);
    }
  };

  const handleEdit = () => {
    dispatch({ type: "SET_SELECTED_UNIT", payload: selectedUnit });
    dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: true });
    handleMenuClose();
  };

  return (
    <>
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell></TableCell>
              <TableCell>ID</TableCell>
              <TableCell>Floor Number</TableCell>
              <TableCell>Unit Number</TableCell>
              <TableCell>Size</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {state.units.length > 0 ? (
              state.units.map((unit) => (
                <React.Fragment key={unit.id}>
                  <TableRow>
                    <TableCell>
                      {unit.isBusinessCenter ? (
                        <IconButton onClick={() => handleExpandUnit(unit.id)}>
                          {state.expandedUnit === unit.id ? (
                            <ExpandLessIcon />
                          ) : (
                            <ExpandMoreIcon />
                          )}
                        </IconButton>
                      ) : null}
                    </TableCell>
                    <TableCell>{unit.id}</TableCell>
                    <TableCell>{unit.floorNumber}</TableCell>
                    <TableCell>{unit.unitNumber}</TableCell>
                    <TableCell>{unit.size} m²</TableCell>
                    <TableCell>{unit.status}</TableCell>
                    <TableCell>
                      <IconButton
                        onClick={(event) => handleMenuOpen(event, unit)}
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
                              payload: unit,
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

                  {unit.isBusinessCenter && state.expandedUnit === unit.id && (
                    <TableRow>
                      <TableCell colSpan={7}>
                        <Collapse
                          in={state.expandedUnit === unit.id}
                          timeout="auto"
                          unmountOnExit
                        >
                          <SubUnitTable
                            unitId={unit.id}
                            floorNumber={unit.floorNumber}
                            subUnits={state.subUnits[unit.id] || []}
                            fetchSubUnits={() => fetchSubUnits(unit.id)}
                          />
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No units available
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* ✅ نافذة التأكيد عند الحذف */}
      <ConfirmationDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        message={`Are you sure you want to delete unit `}
        highlightText={`${selectedUnit?.unitNumber}`}
      />

      {state.selectedUnit && (
        <EditUnit
          open={state.editDialogOpen}
          onClose={() =>
            dispatch({ type: "TOGGLE_EDIT_DIALOG", payload: false })
          }
          unit={state.selectedUnit}
        />
      )}
    </>
  );
};

export default UnitsTable;
