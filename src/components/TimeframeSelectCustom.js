"use client";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: "100%",
  maxWidth: 420,
  bgcolor: "background.paper",
  borderRadius: 2,
  p: 3,
  display: "flex",
  flexDirection: "column",
};

export function TimeframeSelectCustom({
  isModalOpen,
  setIsModalOpen,
  startDate,
  endDate,
  frequency,
  setStartDate,
  setEndDate,
  setFrequency,
}) {
  return (
    <Modal
      open={isModalOpen}
      onClose={() => setIsModalOpen(false)}
      aria-labelledby="custom-timeframe-modal-title"
    >
      <Box
        component="form"
        onSubmit={(e) => e.preventDefault()}
        sx={modalStyle}
        noValidate
      >
        <Typography
          id="custom-timeframe-modal-title"
          variant="h6"
          component="h2"
          gutterBottom
        >
          Custom Timeframe
        </Typography>
        <Stack spacing={2.5} sx={{ margin: "1rem 0" }}>
          <TextField
            label="Start Date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: endDate || undefined },
            }}
            required
            fullWidth
          />
          <TextField
            label="End Date"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: endDate || undefined },
            }}
            required
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel id="frequency-select-label">Frequency</InputLabel>
            <Select
              labelId="frequency-select-label"
              id="frequency-select"
              value={frequency}
              label="Frequency"
              onChange={(e) => setFrequency(e.target.value)}
            >
              <MenuItem value="year">Daily</MenuItem>
              <MenuItem value="year5">Weekly</MenuItem>
              <MenuItem value="year20">Monthly</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Box>
    </Modal>
  );
}
