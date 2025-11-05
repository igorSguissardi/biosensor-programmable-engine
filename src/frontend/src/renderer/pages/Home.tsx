import { useState } from 'react';
import { Button } from '@mui/material';
import { Link } from 'react-router-dom';

export default function Home() {
  const [count, setCount] = useState(0);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold underline">💖 Hello World!</h1>
        <Button 
          component={Link} 
          to="/" 
          variant="outlined" 
          color="secondary"
        >
          Logout
        </Button>
      </div>
      <p className="mt-4">Welcome to your Electron application with React.</p>
      <div className="mt-6">
        <p className="text-xl">Count: {count}</p>
        {count === 10 && <p className="text-green-600 font-bold">Scarpelin Viado! 🎉</p>}
        <Button
          onClick={() => setCount(count + 1)}
          variant='contained'
        >
          Increment
        </Button>
      </div>
    </div>
  );
}
