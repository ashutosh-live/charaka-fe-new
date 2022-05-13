import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Toolbar from '@mui/material/Toolbar';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

const NotFound = () => {
  const navigate = useNavigate();

  const preventDefault = (event: MouseEvent) => {
    event.preventDefault();
    navigate('/', { replace: true });
  };

  return (
    <Box
      component="main"
      sx={{
        backgroundColor: (theme) =>
          theme.palette.mode === 'light'
            ? theme.palette.grey[100]
            : theme.palette.grey[900],
        flexGrow: 1,
        height: '100vh',
        overflow: 'auto',
      }}
    >
      <Toolbar />
      <Typography component="p" variant="h6">
        Maybe the page you are looking for has been removed, or you typed in the
        wrong URL
      </Typography>
      <div>
        <Link color="primary" href="/" onClick={preventDefault}>
          Back to Home?
        </Link>
      </div>
    </Box>
  );
};

export default NotFound;
