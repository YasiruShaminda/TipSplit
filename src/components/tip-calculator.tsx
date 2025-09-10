"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DollarSign,
  Users,
  Minus,
  Plus,
  RotateCcw,
  AlertCircle,
  User,
} from "lucide-react";

type PersonBill = {
  id: number;
  amount: string;
};

export default function TipCalculator() {
  const [bill, setBill] = useState("");
  const [tipOption, setTipOption] = useState("15");
  const [people, setPeople] = useState("1");
  const [splitType, setSplitType] = useState<"even" | "uneven">("even");
  const [personBills, setPersonBills] = useState<PersonBill[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const billValue = useMemo(() => parseFloat(bill) || 0, [bill]);
  const tipPercentage = useMemo(() => parseFloat(tipOption) || 0, [tipOption]);
  const peopleCount = useMemo(() => parseInt(people, 10) || 1, [people]);

  const tipAmount = useMemo(
    () => billValue * (tipPercentage / 100),
    [billValue, tipPercentage]
  );
  const totalAmount = useMemo(
    () => billValue + tipAmount,
    [billValue, tipAmount]
  );

  const formatCurrency = useCallback((value: number) => {
    if (!mounted || isNaN(value) || !isFinite(value)) {
      return "$0.00";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(value);
  }, [mounted]);

  const tipPerPerson = useMemo(
    () => (peopleCount > 0 ? tipAmount / peopleCount : 0),
    [tipAmount, peopleCount]
  );
  const totalPerPerson = useMemo(
    () => (peopleCount > 0 ? totalAmount / peopleCount : 0),
    [totalAmount, peopleCount]
  );

  useEffect(() => {
    if (splitType === "uneven") {
      const currentPeopleCount = peopleCount > 0 ? peopleCount : 1;
      setPersonBills((prev) => {
        const newBills = Array.from({ length: currentPeopleCount }, (_, i) => {
          return prev[i] || { id: i, amount: "" };
        });
        return newBills.slice(0, currentPeopleCount);
      });
    } else {
      setPersonBills([]);
    }
  }, [peopleCount, splitType]);

  const individualBillsTotal = useMemo(
    () =>
      personBills.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0),
    [personBills]
  );
  
  const totalsDoNotMatch = useMemo(
    () => splitType === 'uneven' && billValue > 0 && individualBillsTotal.toFixed(2) !== billValue.toFixed(2),
    [splitType, billValue, individualBillsTotal]
  );

  const handlePeopleChange = (increment: number) => {
    setPeople((prev) => {
      const current = parseInt(prev, 10) || 1;
      const newValue = current + increment;
      return newValue > 0 ? String(newValue) : "1";
    });
  };

  const handlePersonBillChange = (index: number, amount: string) => {
    const newPersonBills = [...personBills];
    newPersonBills[index] = { ...newPersonBills[index], amount };
    setPersonBills(newPersonBills);
  };
  
  const handleReset = () => {
    setBill("");
    setTipOption("15");
    setPeople("1");
    setSplitType("even");
    setPersonBills([]);
  };

  const getPersonTotal = (personAmountStr: string) => {
    const personAmount = parseFloat(personAmountStr) || 0;
    if (billValue === 0) return personAmount;
    const personTip = (personAmount / billValue) * tipAmount;
    return personAmount + personTip;
  };

  const tipButtons = ["10", "15", "20", "25"];

  return (
    <Card className="w-full p-4 sm:p-6 shadow-xl border-primary/10">
      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <div className="space-y-6">
            <div>
              <Label htmlFor="bill" className="font-medium">Bill</Label>
              <div className="relative mt-2">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  id="bill"
                  type="number"
                  placeholder="0.00"
                  className="pl-10 text-lg font-semibold"
                  value={bill}
                  onChange={(e) => setBill(e.target.value)}
                  min="0"
                />
              </div>
            </div>

            <div>
              <Label className="font-medium">Select Tip %</Label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mt-2">
                {tipButtons.map((tip) => (
                  <Button
                    key={tip}
                    variant={tipOption === tip ? "default" : "outline"}
                    onClick={() => setTipOption(tip)}
                    className="text-base"
                  >
                    {tip}%
                  </Button>
                ))}
                <Input
                  type="number"
                  placeholder="Custom"
                  className="text-base"
                  value={tipButtons.includes(tipOption) ? "" : tipOption}
                  onChange={(e) => setTipOption(e.target.value)}
                  min="0"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="people" className="font-medium">Number of People</Label>
              <div className="relative mt-2 flex items-center">
                <Button variant="ghost" size="icon" className="absolute left-1" onClick={() => handlePeopleChange(-1)} disabled={peopleCount <= 1}>
                  <Minus className="h-4 w-4" />
                </Button>
                <Users className="absolute left-12 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground hidden sm:block" />
                <Input
                  id="people"
                  type="number"
                  className="px-12 sm:px-20 text-lg font-semibold text-center"
                  value={people}
                  onChange={(e) => setPeople(e.target.value.replace(/[^0-9]/g, ''))}
                  min="1"
                />
                <Button variant="ghost" size="icon" className="absolute right-1" onClick={() => handlePeopleChange(1)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="bg-accent text-accent-foreground rounded-xl p-6 flex flex-col">
            <div className="space-y-6 flex-grow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg">Tip Amount</p>
                  <p className="text-sm opacity-80">/ person</p>
                </div>
                <p className="text-3xl lg:text-4xl font-bold transition-all duration-300">
                  {formatCurrency(tipPerPerson)}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg">Total</p>
                  <p className="text-sm opacity-80">/ person</p>
                </div>
                <p className="text-3xl lg:text-4xl font-bold transition-all duration-300">
                  {formatCurrency(totalPerPerson)}
                </p>
              </div>
            </div>
            <Button className="w-full mt-6 bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6" onClick={handleReset}>
              <RotateCcw className="mr-2 h-5 w-5" /> Reset
            </Button>
          </div>
        </div>

        <Separator className="my-6" />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="uneven-split" className="text-lg font-medium">Split Unevenly</Label>
            <Switch
              id="uneven-split"
              checked={splitType === "uneven"}
              onCheckedChange={(checked) => setSplitType(checked ? "uneven" : "even")}
            />
          </div>
          {splitType === "uneven" && (
            <div className="space-y-3 pt-2">
              {totalsDoNotMatch && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    The sum of individual bills ({formatCurrency(individualBillsTotal)}) does not match the total bill ({formatCurrency(billValue)}).
                  </AlertDescription>
                </Alert>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {personBills.map((p, index) => (
                  <div key={index} className="space-y-2">
                    <Label>Person {index + 1}'s Total: <span className="font-bold text-primary">{formatCurrency(getPersonTotal(p.amount))}</span></Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input
                        type="number"
                        placeholder="Portion of bill"
                        className="pl-10"
                        value={p.amount}
                        onChange={(e) => handlePersonBillChange(index, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
