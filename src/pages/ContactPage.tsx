import { Typography, Box, TextField, Button, Paper } from "@mui/material";
import { Grid } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useState } from "react";
import { useUser } from "../providers/UserProvider";
import { addContactMessage } from "../services/contactMessagesDataServiceFireBase";

const emptyForm = {
  fullName: "",
  email: "",
  message: "",
};

const ContactPage = () => {
  const { user } = useUser();
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    setStatus("");
    setError("");

    try {
      const userName = form.fullName.trim() || user.displayName;
      await addContactMessage(userName, form.message.trim());
      setForm(emptyForm);
      setStatus("ההודעה נשלחה בהצלחה!");
    } catch {
      setError("שליחת ההודעה נכשלה. נסו שוב.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box sx={{ maxWidth: "600px", mx: "auto", mt: 4 }}>
      <Typography
        variant="h4"
        align="center"
        gutterBottom
        sx={{ mb: 4, fontWeight: 700, color: "primary.dark" }}
      >
        צרו קשר
      </Typography>
      <Paper elevation={0} sx={{ p: 4, borderRadius: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid size={12}>
              <TextField
                fullWidth
                label="שם מלא"
                variant="outlined"
                required
                value={form.fullName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, fullName: e.target.value }))
                }
              />
            </Grid>
            <Grid size={12}>
              <TextField
                fullWidth
                label="אימייל"
                type="email"
                variant="outlined"
                required
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
            </Grid>
            <Grid size={12}>
              <TextField
                fullWidth
                label="הודעה"
                multiline
                rows={4}
                variant="outlined"
                required
                value={form.message}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, message: e.target.value }))
                }
              />
            </Grid>
            <Grid size={12}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                type="submit"
                disabled={isSubmitting}
                endIcon={<SendIcon sx={{ transform: "rotate(180deg)" }} />}
                sx={{ py: 1.5, fontSize: "1.1rem" }}
              >
                {isSubmitting ? "שולח..." : "שליחת הודעה"}
              </Button>
            </Grid>
            {status && (
              <Grid size={12}>
                <Typography color="success.main" align="center">
                  {status}
                </Typography>
              </Grid>
            )}
            {error && (
              <Grid size={12}>
                <Typography color="error.main" align="center">
                  {error}
                </Typography>
              </Grid>
            )}
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default ContactPage;
