# Requirements Specification: Multi-Process Rack Status Dashboard

## 1. Project Overview
The objective is to create a multi-process mockup dashboard system to monitor and manage trolley rack statuses across four distinct production lines. The system features a central navigation hub and four identical control dashboards with integrated robot simulation, interlocking logic, and role-based access.

## 2. Navigation Architecture
### 2.1 Main Dashboard (Home) at fa-chart-simple icon 
* **Purpose:** Serves as the landing page and navigation hub.
* **Navigation Elements:** Four large, distinct buttons or cards to navigate to the individual process dashboards:
    1.  **EDU MP Dashboard**
    2.  **EDU POF Dashboard**
    3.  **BOX MP Dashboard**
    4.  **BOX POF Dashboard**
* **Header:** Shows system-wide status or title.

## 3. Process Dashboard UI

### 3.1 Station Layout
#### 3.1.1 EDU MP Dashboard
Display four stations in a 2x2 grid:
| MP 1 | MP 3 |
| :--- | :--- |
| MP 2 | MP 4 |

#### 3.1.2 EDU POF Dashboard
Display four stations in a 2 group of 1x2 grid:
each group have 2 station call Engine and Transmission Group 
| ENG A | ENG B|
| TRN A | TRN B|

#### 3.1.3 BOX MP Dashboard
Display 4 group of stations
1 group: BCR2 group display 1x3 grid
| BCR2-1 | BCR2-2 | BCR2-3 |
2 group: SPOT group display 1x3 grid
| SPOT-1 | SPOT-2 | SPOT-3 |
3 group: BCR1&RS group display 2x2 grid
| BCR1-1 | BCR1-2 |
| :--- | :--- |
| RS-1 | RS-2 |
4 group: BOX group display 1x3 grid
| BOX-1 | BOX-2 | BOX-3 |

#### 3.1.4 BOX POF Dashboard
Display 5 group of stations
1 group: BCR2 group display 1x2 grid
| BCR2 A | BCR2 B |
2 group: SPOT group display 1x2 grid
| SPOT A | SPOT B |
3 group: BCR1 group display 1x2 grid
| BCR1 A | BCR1 B |
4 group: RS group display 1x2 grid
| RS A | RS B |
5 group: BOX group display 1x2 grid
| BOX A | BOX B|

### 3.2 Visual Indicators
* **Dynamic UI:** 
    * 1. EDU MP & EDU POF The layout must automatically scale to fit the screen height/width to ensure all 4 stations are visible simultaneously without scrolling.
    * 2. BOX MP & BOX POF The layout must automatically scale to fit the screen height/width to ensure at maximum 3 row of stations and can scrolling to see other.
* **Station Card:** A container representing the station.
    * incase it have sub group make sure it stay in side sub group card.
* **Robot Highlight:** The station currently targeted by the robot must have a high-visibility indicator (e.g., a glowing neon border or pulsating background).
    * incase POF dashboard each subgroup must indicate 1 robot hightlight.
* **Status Squares:** Status is shown as a large colored square filling the majority of the station card:
    * **No Trolley:** ⬛ **Gray**
    * **Empty Trolley:** 🟨 **Yellow**
    * **Full Trolley:** 🟩 **Green**
* **Text Overlay:** The status text (e.g., "FULL TROLLEY") must be centered inside the square, using the largest possible font size for long-distance visibility.

## 4. Functional Requirements

### 4.1 Initial State (System Start)
Upon loading a dashboard, the default state is:
#### 4.1.1 EDU MP
* **Station 1:** No Trolley (Gray)
* **Station 2:** Empty Trolley (Yellow) - **Robot Highlighted**
* **Station 3:** Empty Trolley (Yellow)
* **Station 4:** Empty Trolley (Yellow)
#### 4.1.2 EDU POF
* **ENG A:** Full Trolley (Green) - **Robot Highlighted**
* **ENG B:** Full Trolley (Green) 
* **TRN A:** Full Trolley (Green) - **Robot Highlighted**
* **TRN B:** Full Trolley (Green)
#### 4.1.3 BOX MP
* **BCR2 1:** No Trolley (Gray) 
* **BCR2 2:** Full Trolley (Green) - **Robot Highlighted**
* **BCR2 3:** Full Trolley (Green)
* **SPOT 1:** No Trolley (Gray) 
* **SPOT 2:** Full Trolley (Green) - **Robot Highlighted**
* **SPOT 3:** Full Trolley (Green)
* **BCR1 1:** Full Trolley (Green) - **Robot Highlighted**
* **BCR1 2:** No Trolley (Gray)
* **RS 1:** Full Trolley (Green) - **Robot Highlighted**
* **RS 2:** No Trolley (Gray)
* **BOX 1:** Full Trolley (Green) 
* **BOX 2:** Full Trolley (Green) - **Robot Highlighted**
* **BOX 3:** Full Trolley (Green)
#### 4.1.4 BOX POF
**BCR2 A:** Full Trolley (Green) - **Robot Highlighted**
**BCR2 B:** Full Trolley (Green)
**SPOT A:** Full Trolley (Green) - **Robot Highlighted**
**SPOT B:** Full Trolley (Green)
**BCR1 A:** Full Trolley (Green) - **Robot Highlighted**
**BCR1 B:** Full Trolley (Green)
**RS A:** Full Trolley (Green) - **Robot Highlighted**
**RS B:** Full Trolley (Green)
**BOX A:** Full Trolley (Green) - **Robot Highlighted**
**BOX B:** Full Trolley (Green)

### 4.2 User Roles & Permissions
### MP type dashboard
#### A. Normal User
* **Interaction:** Toggle action only.
* **Allowed Transitions:** 
    * EDU MP: Empty Trolley ↔ Full Trolley.
    * BOX 3 stations MP: Empty Trolley ↔ Full Trolley.
    * BOX 2 stations MP
        * Highlight station: No Trolley ↔ Full Trolley.
        * Other station: Empty Trolley ↔ No Trolley
* **Restriction:** 
    * EDU MP: Cannot interact if the status is "No Trolley."
    * BOX 3 stations MP: Cannot interact if the status is "No Trolley."
    * BOX 2 stations MP: no restriction
* **Interlock:** 
    * EDU MP: Can only click the toggle button for the **currently highlighted station**. All other station buttons are disabled.
    * BOX 3 stations MP: Can only click the toggle button for the **currently highlighted station**. All other station buttons are disabled.
    * BOX 2 stations MP: no interlock

#### B. High User (Admin)
* **Interaction:** Free selection (Manual override).
* **Allowed Transitions:** Can change any station to No Trolley, Empty, or Full at any time.
* **Interlock Control:** A settings toggle to Enable/Disable the "Normal User Interlock" (allowing normal users to click non-highlighted stations if turned off).

### POF type dashboard
#### A. Normal User
* **Interaction:** View Only

#### B. High User (Admin)
* **Interaction:** Free selection (Manual override).
* **Allowed Transitions:** Can change any station to No Trolley, Empty, or Full at any time.
* **Allowed Highlight Robot:** In each group of 2 POF (A/B) it switch Robot Highlight from one station to toggle station

### 4.3 Filtering Station
* if in dashboard have multiple group it can do filtering to show only specific group or show all group.

## 5. Simulation & Business Logic

### 5.1 EDU MP logic
#### 5.1.1 Robot Movement Sequence
* The robot follows a fixed loop: **Station 2 → Station 3 → Station 4 → Station 1 → Station 2...**
* **Trigger Condition:** The "Move Robot" simulation trigger can *only* be pressed if the current highlighted station is in **"Full Trolley"** status.

#### 5.1.2 Transition Logic (On Trigger)
When the "Move Robot" trigger is activated:
1.  **Current Station:** Status changes to **No Trolley** (Robot has picked up the full rack).
2.  **Previous Station:** The station the robot occupied *before* the current one changes to **Empty Trolley** (Simulating a returned empty rack).
3.  **Highlight Move:** The highlight moves to the next station in the sequence.

### 5.1.3 Simulation Controls
* **Role Switch:** Toggle between "Normal User" and "High User."
* **Move Robot Button:** Manual trigger for the sequence above.
* **Sim-Hide (Production View):** A master button to hide all simulation and role-switching controls, leaving only the clean dashboard interface.

### 5.2 BOX MP logic
#### 5.2.1 for 3 MP stations
##### 5.2.1.1 Robot Movement Sequence
* The robot follows a fixed loop: **Station 2 → Station 3 → Station 1 → Station 2...**
* **Trigger Condition:** The "Move Robot" simulation trigger can *only* be pressed if the current highlighted station is in **"Full Trolley"** status.

##### 5.2.1.2 Transition Logic (On Trigger)
When the "Move Robot" trigger is activated:
1.  **Current Station:** Status changes to **No Trolley** (Robot has picked up the full rack).
2.  **Previous Station:** The station the robot occupied *before* the current one changes to **Empty Trolley** (Simulating a returned empty rack).
3.  **Highlight Move:** The highlight moves to the next station in the sequence.

#### 5.2.1.3 Simulation Controls
* **Role Switch:** Toggle between "Normal User" and "High User."
* **Move Robot Button:** Manual trigger for the sequence above.
* **Sim-Hide (Production View):** A master button to hide all simulation and role-switching controls, leaving only the clean dashboard interface.

#### 5.2.2 for 2 MP stations 
##### 5.2.2.1 Robot Movement Sequence
* **No move sequence** robot highlight is fix at the same as initial state defined.
* **Trigger condition** The "Move Robot" simulation trigger can *only* be pressed if the current highlighted station is in **"Full Trolley"** status.

##### 5.2.2.2 Transition Logic (On Trigger)
When the "Move Robot" trigger is activated:
1.  **Current Station:** Status changes to **No Trolley** (Robot has picked up the full rack).
2.  **Other Station:** Status change to **Empty Trolley** (Robot place empty rack)

#### 5.2.2.3 Simulation Controls
* **Role Switch:** Toggle between "Normal User" and "High User."
* **Move Robot Button:** Manual trigger for the sequence above.
* **Sim-Hide (Production View):** A master button to hide all simulation and role-switching controls, leaving only the clean dashboard interface.

### 5.3 EDU/BOX POF logic
##### 5.3.1 Robot Movement Sequence
* **Move Sequence** robot highlight is switch from one station to another station in each group.
* **Trigger condition** 
  - The **"Move Robot"** simulation trigger can *only* be pressed if the current highlighted station is in **"Empty Trolley"** status.
  - The **"Emptying Trolley"** simulation trigger can *only* be pressed if the current highlighted station is in **"Full Trolley"** status.

##### 5.3.2 Transition Logic (On Trigger)
When the "Move Robot" trigger is activated:
1.  **Current Station:** Status changes to **No Trolley** (Robot has picked up the empty rack).
2.  **Other Station:** Status not changes just switch robot highlight to it station.

#### 5.3.3 Simulation Controls
* **Role Switch:** Toggle between "Normal User" and "High User."
* **Move Robot Button:** Manual trigger for the sequence above.
* **Emptying Button:** Manual trigger for change highligh station to **"Empty Trolley"**
* **Sim-Hide (Production View):** A master button to hide all simulation and role-switching controls, leaving only the clean dashboard interface.


## 6. Process Groups
All four dashboards (**EDU MP, EDU POF, BOX POF, BOX MP**) act as independent instances (status in one does not affect the others).