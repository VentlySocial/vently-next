"use client"

import * as React from "react"
import { AttendeeCard } from "./attendee-card"
import { AttendeeRow } from "./attendee-row"

const peopleData = [
  { name: "Alice Johnson", status: "5/5", checkedIn: true },
  { name: "Aaron Davis", status: "3/5", checkedIn: true },
  { name: "Ava Brown", status: "4/5", checkedIn: true },
  { name: "Andrew Wilson", status: "2/5", checkedIn: true },
  { name: "Amelia Clark", status: "5/5", checkedIn: true },
  { name: "Anthony Martinez", status: "4/5", checkedIn: true },
  { name: "Bella Brown", status: "5/5", checkedIn: true },
  { name: "Bobby Black", status: "5/5", checkedIn: true },
  { name: "Brandon Blue", status: "5/5", checkedIn: true },
  { name: "Bianca Bell", status: "5/5", checkedIn: true },
  { name: "Brianna Brooks", status: "5/5", checkedIn: true },
  { name: "Brett Baker", status: "5/5", checkedIn: true },
  { name: "Charlie Chan", status: "4/5", checkedIn: true },
  { name: "Catherine Zeta-Jones", status: "3/5", checkedIn: true },
  { name: "Cameron Diaz", status: "5/5", checkedIn: true },
  { name: "Chris Hemsworth", status: "4/5", checkedIn: true },
  { name: "Clara Oswald", status: "2/5", checkedIn: true },
  { name: "Janice Mathias", status: "5/5", checkedIn: true },
  { name: "Alice Mitchell Johnson", status: "3/5", checkedIn: false },
  { name: "Michael Brown Chastaine", status: "2/5", checkedIn: false },
  { name: "Emily Davis", status: "5/5", checkedIn: true },
  { name: "William Wilson", status: "4/5", checkedIn: false },
  { name: "Olivia Martinez", status: "5/5", checkedIn: true },
  { name: "James Anderson", status: "3/5", checkedIn: false },
  { name: "Sophia Taylor", status: "4/5", checkedIn: false },
  { name: "Liam Thomas", status: "2/5", checkedIn: false },
  { name: "Isabella Jackson", status: "5/5", checkedIn: true },
  { name: "Benjamin White", status: "4/5", checkedIn: false },
  { name: "Mia Harris", status: "3/5", checkedIn: false },
  { name: "Lucas Martin", status: "5/5", checkedIn: true },
  { name: "Ava Thompson", status: "4/5", checkedIn: true },
  { name: "Elijah Garcia", status: "2/5", checkedIn: true },
  { name: "Charlotte Martinez", status: "5/5", checkedIn: true },
  { name: "Henry Robinson", status: "3/5", checkedIn: true },
]




const groupPeopleAlphabetically = (data: { name: string, status: string, checkedIn: boolean }[]) => {
  return data.reduce<Record<string, { name: string, status: string, checkedIn: boolean }[]>>((acc, person) => {
    const firstLetter = person.name[0].toUpperCase()
    if (!acc[firstLetter]) {
      acc[firstLetter] = []
    }
    acc[firstLetter].push(person)
    return acc
  }, {})
}

export default function AttendeesTab() {
  const groupedPeople = groupPeopleAlphabetically(peopleData)

  return (
    <div className="bg-background text-foreground p-6 flex flex-col gap-6">
  <main className="flex-grow">
        <div className="hidden lg:flex flex-col gap-6">
          {Object.entries(groupedPeople).map(([letter, people]) => (
            <div key={letter} className="flex flex-col gap-4">
              <h2 className="text-3xl font-bold text-foreground">{letter}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {people.map((person, index) => (
                  <AttendeeCard key={index} {...person} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="block lg:hidden">
            <div className="flex items-center justify-between p-4 bg-primary-foreground rounded-t-md border-b border-border">
                <p className="text-sm font-semibold text-muted-foreground">Name</p>
                <p className="text-sm font-semibold text-muted-foreground">Checked In</p>
            </div>
            <div className="flex flex-col border-x border-border">
                {peopleData.map((person, index) => (
                    <AttendeeRow key={index} {...person} />
                ))}
            </div>
        </div>

      </main>
    </div>
  )
}
