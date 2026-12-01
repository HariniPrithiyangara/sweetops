"use client";

import * as React from "react";
import { Breadcrumb } from "@/components/shell/Breadcrumb";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { useSimStore } from "@/stores/useSimStore";
import { ROLE_LABELS, type UserRole } from "@/lib/sim/types";

export default function SettingsPage() {
  const { theme, setTheme, role, setRole } = useSimStore();
  const [language, setLanguage] = React.useState<"en" | "ta">("en");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Breadcrumb items={[{ label: "Settings" }]} />

      <div>
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Store & System Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Chain configuration, theme, role access, and language preferences.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance & Theme</CardTitle>
            <CardDescription>
              Cream Light for retail floor; Kitchen-Dark for 2m KDS glanceability.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            <Button
              variant={theme === "light" ? "primary" : "outline"}
              onClick={() => setTheme("light")}
            >
              Cream Light
            </Button>
            <Button
              variant={theme === "kitchen-dark" ? "primary" : "outline"}
              onClick={() => setTheme("kitchen-dark")}
            >
              Kitchen-Dark
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Language (i18n)</CardTitle>
            <CardDescription>
              English active; Tamil labels ready for Phase 6 localization.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Button
              variant={language === "en" ? "secondary" : "outline"}
              onClick={() => setLanguage("en")}
            >
              English
            </Button>
            <Button
              variant={language === "ta" ? "secondary" : "outline"}
              onClick={() => setLanguage("ta")}
            >
              தமிழ் (Tamil-ready)
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tax Placeholder (Illustrative)</CardTitle>
            <CardDescription>
              Non-binding GST breakdown for POS & Reports simulation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Mithai & Savories</span>
              <StatusBadge tone="info" label="5% GST (Illustrative)" />
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Premium Gift Boxes</span>
              <StatusBadge tone="info" label="12% GST (Illustrative)" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Role</CardTitle>
            <CardDescription>
              Controls navigation visibility and UI density.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
              <Button
                key={r}
                size="sm"
                variant={role === r ? "primary" : "outline"}
                onClick={() => setRole(r)}
              >
                {ROLE_LABELS[r]}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
