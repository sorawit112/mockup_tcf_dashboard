# Requirements Specification: Rack Status Dashboard Mockup

## 1. Project Overview
The objective is to create a mockup dashboard application to monitor and manage the status of trolley racks across four physical stations. The system integrates robot tracking and user-role-based permissions to ensure safe and efficient trolley handling.

## 2. User Interface Requirements

### 2.1 Station Layout
The dashboard must display four stations arranged in a 2x2 grid to reflect their physical orientation:
| Station 1 | Station 3 |
| :--- | :--- |
| Station 2 | Station 4 |

### 2.2 Visual Indicators
* **Station Card:** Each station should be represented by a card or container showing the Station ID and current status.
* **Robot Highlight:** The station currently designated as the robot's destination must be visually highlighted (e.g., glowing border, background color change, or an "Active" icon).
* **Status Indicators:** Use distinct colors/icons for the three states which respresent as square with color and status text is inside the square and make it as large as possible to be clearly visible from distance: 
    * **No Trolley:** (e.g., Gray)
    * **Empty Trolley:** (e.g., Yellow)
    * **Full Trolley:** (e.g., Green)
* **Dynamics UI** Make 4 station Card can always fit in single view without scrolling

## 3. Functional Requirements

### 3.1 Trolley Statuses
The system tracks three primary states for each rack:
1.  **No Trolley**: The rack is currently vacant.
2.  **Empty Trolley**: A trolley is present but contains no material.
3.  **Full Trolley**: A trolley is present and loaded with material.
4.  **initial State**: station:{1: **No Trolley**, 2: **Empty Trolley**, 3: **Empty Trolley**, 4: **Empty Trolley**, Robot: **station 2**}

### 3.2 User Roles and Permissions
The application must distinguish between two user levels:

#### A. Normal User
* **Action Type:** Limited to a "Toggle" action.
* **Allowed Transitions:** Can only switch status between **Empty Trolley** and **Full Trolley**. cannot trigger if it **No Trolley**
* **Constraint (Interlock):** Can only perform updates on the **highlighted station** (the station the robot is heading to). Buttons for other stations must be disabled or hidden. 

#### B. High User (Admin)
* **Action Type:** Free selection/Update.
* **Allowed Transitions:** Can freely change any station to any status (**No Trolley**, **Empty**, or **Full**).
* **Interlock Control** Can change setting if it interlock or not interlock "Normal User"
* **Constraint:** No interlock constraints; can update any station at any time regardless of robot position.

## 4. Business Logic & Interlock
* **The Interlock Logic:** To prevent manual errors during robot operation, the "Normal User" is locked out of interacting with any station that is not the current target of the robot.
* **Toggle Logic:** For Normal Users, if the state is "Empty," the button click changes it to "Full." If the state is "Full," the button click changes it to "Empty."

## 5. Technical Mockup Specifications
* **Mockup Interaction:** For the purpose of the mockup, provide a way to switch between "Normal User" and "High User" views to test permissions.
* **Robot Simulation:** Provide a manual trigger to move the "Robot Highlight" following sequnce start from station 2 -> 3 -> 4 -> 1 -> 2 -> ... to demonstrate the interlock logic. also when triggering current station automatically change to No Trolley at a same time with previous station change to empty trolley then robot highlight move to next station. and trigger can do only if that highlight station is full. 
* **Sim-Hide Toggle:** A "Master View" button that hides these Robot Simulation controls to demonstrate the final production look and feel.