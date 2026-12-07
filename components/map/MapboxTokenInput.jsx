'use client';

import { useState } from 'react';
import { MapPin, ExternalLink, Key } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const MapboxTokenInput = ({ onTokenSubmit }) => {
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!token.trim()) {
      setError('Please enter your Mapbox access token');
      return;
    }

    if (!token.startsWith('pk.')) {
      setError(
        'Invalid token format. Mapbox public tokens start with "pk."'
      );
      return;
    }

    onTokenSubmit(token.trim());
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 bg-gradient-to-b from-primary/5 to-primary/10">
      <div className="w-full max-w-sm bg-card rounded-2xl shadow-elevated p-6 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-8 h-8 text-primary" />
        </div>

        <h3 className="font-bold text-lg text-center mb-2">
          Enable Interactive Map
        </h3>

        <p className="text-sm text-muted-foreground text-center mb-4">
          Enter your Mapbox public access token to view real-time civic
          issues on an interactive map.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <div className="relative">
              <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="pk.eyJ1IjoiZXhhbXBsZSI..."
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  setError('');
                }}
                className="pl-10"
              />
            </div>

            {error && (
              <p className="text-xs text-critical mt-1">
                {error}
              </p>
            )}
          </div>

          <Button type="submit" className="w-full">
            Enable Map
          </Button>
        </form>

        <div className="mt-4 p-3 bg-muted/50 rounded-lg">
          <p className="text-xs text-muted-foreground">
            <strong>How to get your token:</strong>
          </p>

          <ol className="text-xs text-muted-foreground mt-1 space-y-1 list-decimal list-inside">
            <li>Go to Mapbox.com and create a free account</li>
            <li>Find your public token in the Tokens section</li>
            <li>Copy and paste it above</li>
          </ol>

          <a
            href="https://account.mapbox.com/access-tokens/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary mt-2 hover:underline"
          >
            Get your Mapbox token
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

export default MapboxTokenInput;
