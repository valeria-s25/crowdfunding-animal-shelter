// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Crowdfunding {
    string public projectName;
    string public description;
    uint256 public goal;
    uint256 public totalFunds;
    address public owner;

    constructor(
        string memory _name,
        string memory _description,
        uint256 _goal
    ) {
        projectName = _name;
        description = _description;
        goal = _goal;
        owner = msg.sender;
    }

    function fund() external payable {
        totalFunds += msg.value;
    }

    function withdraw() external {
        require(msg.sender == owner, "Not owner");
        require(totalFunds >= goal, "Goal not reached");
        payable(owner).transfer(address(this).balance);
    }

    function refund() external {
        revert("Not implemented");
    }
}
